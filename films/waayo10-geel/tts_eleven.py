# Voice each line with ElevenLabs "Salma - Calm" (Somali, female), model eleven_v3. The key is injected by the session proxy.
# usage: SPEED=1.1 python tts_eleven.py lines.json voices
import json, subprocess, sys, os, tempfile, numpy as np, soundfile as sf
VOICE = os.environ.get('VOICE', 'efx5s2BTOMZXeFdQCwLN'); MODEL = os.environ.get('MODEL', 'eleven_v3'); SPEED = float(os.environ.get('SPEED', '1.0'))
lines = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
only = set(os.environ.get('ONLY', '').split(',')) - {''}
dur = json.load(open(f'{out}/dur.json')) if os.path.exists(f'{out}/dur.json') else {}
for L in lines:
    if only and L['id'] not in only: continue
    body = {'text': L.get('say', L['text']), 'model_id': MODEL, 'language_code': 'so', 'voice_settings': {'stability': .5, 'similarity_boost': .8, 'speed': SPEED}}
    if L.get('seed') is not None: body['seed'] = L['seed']
    mp3 = tempfile.mktemp(suffix='.mp3')
    code = subprocess.run(['curl', '-sS', '-o', mp3, '-w', '%{http_code}', '-X', 'POST', f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128',
                           '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json', '--data-binary', json.dumps(body, ensure_ascii=False)], capture_output=True, text=True).stdout
    if code != '200': print(open(mp3, errors='ignore').read()[:400]); sys.exit(f"{L['id']}: HTTP {code}")
    wav = mp3[:-4] + '.wav'; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '24000', wav], check=True)
    a, sr = sf.read(wav); os.remove(mp3); os.remove(wav)
    idx = np.where(np.abs(a) > 10 ** (-45 / 20))[0]; a = a[max(0, idx[0] - int(.03 * sr)):idx[-1] + int(.08 * sr)]
    sf.write(f"{out}/{L['id']}.wav", a, sr); dur[L['id']] = round(len(a) / sr, 3); print(L['id'], dur[L['id']])
json.dump(dur, open(f'{out}/dur.json', 'w'), indent=1); print('total', round(sum(dur.values()), 2))
