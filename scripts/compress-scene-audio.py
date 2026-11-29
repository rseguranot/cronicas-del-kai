from pathlib import Path
import argparse
import sys
import wave


root = Path(__file__).resolve().parents[1]
local_tools = root / ".private" / "audio-tools"
if local_tools.is_dir():
    sys.path.insert(0, str(local_tools))

import lameenc


def encode(master):
    with wave.open(str(master), "rb") as source:
        if source.getsampwidth() != 2 or source.getnchannels() != 1:
            raise ValueError(f"Se esperaba audio PCM mono de 16 bits en {master.name}")
        encoder = lameenc.Encoder()
        encoder.set_in_sample_rate(source.getframerate())
        encoder.set_channels(1)
        encoder.set_bit_rate(48)
        encoder.set_quality(2)
        audio = encoder.encode(source.readframes(source.getnframes())) + encoder.flush()
    master.with_suffix(".mp3").write_bytes(audio)


parser = argparse.ArgumentParser(description="Comprime las pistas de escena para el lector.")
parser.add_argument("--draft", metavar="VOLUMEN", choices=[f"ls-{number}" for number in range(1, 13)])
parser.add_argument("--scene", metavar="SECCIÓN", nargs="+", type=int)
options = parser.parse_args()
if options.draft:
    masters = sorted((root / ".private" / "audio-drafts" / options.draft).glob("*.wav"))
else:
    masters = sorted((root / "media" / "scenes").glob("ls-*/*.wav"))
if options.scene:
    selected_sections = {str(section) for section in options.scene}
    masters = [master for master in masters if master.name.split("-", 1)[0] in selected_sections]
if not masters:
    raise SystemExit("No hay pistas de escenas para comprimir.")
for master in masters:
    encode(master)
print(f"{len(masters)} pistas MP3.")
