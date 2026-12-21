"""Re-voice every line that has a Somali C (the ʿayn sound, ع) so Salma (ElevenLabs v3) says it right.
v3 reads Latin 'c' as k/x/h. Spelling each C word in Arabic script (with vowel marks) gets ع, but how much the rest of the line
keeps its Somali accent varies from take to take. So: N takes per line, each judged by a Somali speech recogniser
(MMS-1b-all, Somali adapter, letter by letter) against the Latin spelling; the take with the lowest letter error
(plus a penalty for every C not heard as c) wins. Writes voices_raw/<id>.wav and cfix_report.json.
usage (from the film folder): ../../.venv/bin/python <this> lines.json voices_raw   (judge runs in $ASR_PY)"""
import json, os, re, subprocess, sys, tempfile, numpy as np, soundfile as sf
AR = {'cudur': 'عُدُر', 'calaamad': 'عَلَامَد', 'caafimaad': 'عَافِيمَاد', 'cabbir': 'عَبِّر', 'cabbirkaagu': 'عَبِّرْكَاگُو', 'cun': 'عُن',
      'socod': 'سُعُد', 'daciif': 'دَعِيف', 'daciifa': 'دَعِيفَا', 'magaceeda': 'مَگَعِيدَا', 'macnihiisu': 'مَعْنِهِيسُو',
      'socotaa': 'سُعُوتَا', 'barakiciyeen': 'بَرَكِعِيَين', 'noocan': 'نُوعَن', 'carruurtana': 'عَرُّورْتَنَا', 'jilicsan': 'جِلِعْسَن',
      'dhaawici': 'دَاوِعِي', 'dhaawacan': 'ڈَاوَعَن', 'dhacdaa': 'ڈَعْدَا', 'dhacday': 'ڈَعْدَي', 'dhacdo': 'ڈَعْدُو', 'dhaca': 'ڈَعَا', 'cuna': 'عُنَا', 'cuntaa': 'عُنْتَا', 'cunin': 'عُنِن', 'cabto': 'عَبْتُو', 'cabitaannada': 'عَبِتَانَّدَا', 'macaanka': 'مَعَانْكَا', 'nooca': 'نُوعَا', 'cagaha': 'عَگَهَا', 'isticmaal': 'إِسْتِعْمَال', 'macaanaado': 'مَعَانَادُو', 'dheecaan': 'دِيعَان', 'nooc': 'نُوع', 'caan': 'عَان', 'ganacsanayay': 'گَنَعْسَنَيَي', 'isticmaalaa': 'إِسْتِعْمَالَا', 'cadarka': 'عَدَرْكَا', 'jadeecada': 'جَدِيعَدَا', 'jadeecadu': 'جَدِيعَدُو', 'jadeeco': 'جَدِيعُو', 'saacadood': 'سَاعَدُود', 'qufaca': 'قُفَعَا', 'qufac': 'قُفَع', 'cas': 'عَس', 'difaaca': 'دِفَاعَا', 'carruurta': 'عَرُّورْتَا', 'carruur': 'عَرُّور', 'magaca': 'مَگَعَا', 'dhacay': 'ڈَعَي', 'cabsi': 'عَبْسِي', 'cabsidu': 'عَبْسِدُو', 'carruurtuna': 'عَرُّورْتُنَا', 'lacagtaasi': 'لَعَگْتَاسِي', 'lacagtu': 'لَعَگْتُو', 'lacagaha': 'لَعَگَهَا', 'lacag': 'لَعَگ', 'cuntada': 'عُنْتَدَا', 'canshuur': 'عَنْشُور', 'caano': 'عَانُو', 'caanaha': 'عَانَهَا', 'cunto': 'عُنْتُو', 'fiican': 'فِيعَن', 'cad': 'عَد', 'caafimaadka': 'عَافِيمَادْكَا'}
TAKES = json.loads(os.environ['TAKES']) if os.environ.get('TAKES') else [(0.0, 1), (0.0, 2), (0.0, 3), (0.0, 4), (0.5, 1), (0.5, 2)]
def to_say(t):
    def f(m):
        w = m.group(0); k = w.lower()
        if 'c' not in k: return w
        if k not in AR: sys.exit(f'no Arabic spelling for {w!r}')
        return AR[k]
    return re.sub(r"[A-Za-zÀ-ÿ]+", f, t)
def tts(text, stab, seed, wav):
    body = {'text': text, 'model_id': 'eleven_v3', 'language_code': 'so', 'seed': seed, 'voice_settings': {'stability': stab, 'similarity_boost': .8}}
    mp3 = tempfile.mktemp(suffix='.mp3')
    c = subprocess.run(['curl', '-sS', '-o', mp3, '-w', '%{http_code}', '-X', 'POST', 'https://api.elevenlabs.io/v1/text-to-speech/efx5s2BTOMZXeFdQCwLN?output_format=mp3_44100_128',
        '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json', '--data-binary', json.dumps(body, ensure_ascii=False)], capture_output=True, text=True).stdout
    if c != '200': sys.exit(f'HTTP {c}: ' + open(mp3, errors='ignore').read()[:300])
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '24000', wav], check=True); os.remove(mp3)
    a, sr = sf.read(wav); idx = np.where(np.abs(a) > 10 ** (-45 / 20))[0]
    sf.write(wav, a[max(0, idx[0] - int(.03 * sr)):idx[-1] + int(.08 * sr)], sr)
def norm(s): return re.sub(r'[^a-z]', '', s.lower())
def score(ref, hyp):
    n, m = len(ref), len(hyp); D = np.zeros((n + 1, m + 1), int); D[:, 0] = range(n + 1); D[0, :] = range(m + 1)
    for i in range(1, n + 1):
        for j in range(1, m + 1): D[i, j] = min(D[i-1, j] + 1, D[i, j-1] + 1, D[i-1, j-1] + (ref[i-1] != hyp[j-1]))
    i, j, hit = n, m, 0
    while i > 0 and j > 0:
        if D[i, j] == D[i-1, j-1] + (ref[i-1] != hyp[j-1]): hit += ref[i-1] == 'c' and hyp[j-1] == 'c'; i, j = i - 1, j - 1
        elif D[i, j] == D[i-1, j] + 1: i -= 1
        else: j -= 1
    tot = ref.count('c'); cer = D[n, m] / n
    return round(cer + .15 * (tot - hit) / max(tot, 1), 3), round(cer, 3), hit, tot
lines = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True); tmp = out + '/_takes'; os.makedirs(tmp, exist_ok=True)
todo = [L for L in lines if 'c' in L.get('say', L['text']).lower()]
only = set(os.environ.get('ONLY', '').split(',')) - {''}
if only: todo = [L for L in todo if L['id'] in only]
for L in todo:
    say = to_say(L.get('say', L['text'])); print(L['id'], say, flush=True)
    for stab, seed in TAKES:
        w = f"{tmp}/{L['id']}_{stab}_{seed}.wav"
        if not os.path.exists(w): tts(say, stab, seed, w)
wavs = sorted(f'{tmp}/{f}' for f in os.listdir(tmp) if f.endswith('.wav') and f.split('_')[0] in {L['id'] for L in todo})
res = subprocess.run([os.environ['ASR_PY'], os.environ['ASR_SCRIPT']] + wavs, capture_output=True, text=True).stdout
hyp = {l.split('|')[0].strip(): l.split('|', 1)[1].strip() for l in res.splitlines() if '|' in l}
rep = json.load(open('cfix_report.json')) if os.path.exists('cfix_report.json') else {}
for L in todo:
    ref = norm(L.get('say', L['text'])); cands = []
    for f, h in hyp.items():
        if f.startswith(L['id'] + '_'): cands.append((score(ref, norm(h)), f, h))
    cands.sort(); (s, cer, hit, tot), best, h = cands[0]
    os.replace if False else None
    import shutil; shutil.copy(f'{tmp}/{best}', f"{out}/{L['id']}.wav")
    rep[L['id']] = {'best': best, 'score': s, 'cer': cer, 'c_heard': f'{hit}/{tot}', 'heard': h, 'all': [(c[0][0], c[1]) for c in cands]}
    print(L['id'], best, 'cer', cer, 'c', f'{hit}/{tot}', '|', h, flush=True)
json.dump(rep, open('cfix_report.json', 'w'), indent=1, ensure_ascii=False)
