from pathlib import Path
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


masters = sorted((root / "media" / "scenes").glob("ls-*/*.wav"))
if not masters:
    raise SystemExit("No hay pistas de escenas para comprimir.")
for master in masters:
    encode(master)
print(f"{len(masters)} pistas MP3.")
