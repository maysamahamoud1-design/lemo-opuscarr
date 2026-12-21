"""Caption timing from the audio itself: CTC forced alignment of each line's spoken text against voices/<id>.wav with the
Somali MMS model (facebook/mms-1b-all, adapter 'som'). Spoken words get their real start/end; the on-screen words
(lines.json 'text', which may write numbers as digits) are mapped onto them. Writes voices/words.json and voices/words.js.
Run from the film folder with a Python that has torch + transformers: <py> tools/align.py"""
import json, os, re, sys, unicodedata, difflib, numpy as np, soundfile as sf, torch
os.environ['HF_HUB_OFFLINE'] = '1'
from transformers import Wav2Vec2ForCTC, AutoProcessor
P = AutoProcessor.from_pretrained('facebook/mms-1b-all', target_lang='som')
M = Wav2Vec2ForCTC.from_pretrained('facebook/mms-1b-all', target_lang='som', ignore_mismatched_sizes=True).eval(); torch.set_num_threads(4)
V = P.tokenizer.get_vocab(); BLANK = P.tokenizer.pad_token_id; SEP = V.get('|')
def chars(w):
    w = unicodedata.normalize('NFD', w.lower()); w = ''.join(c for c in w if not unicodedata.combining(c))
    return [V[c] for c in w if c in V and c != '|']
def norm(w): return ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if c.isalnum())
def align(wav, words):
    a, sr = sf.read(wav); a = a.mean(1) if a.ndim > 1 else a
    x = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32)
    with torch.no_grad(): lp = torch.log_softmax(M(**P(x, sampling_rate=16000, return_tensors='pt')).logits[0], -1).numpy()
    T = lp.shape[0]; fr = len(a) / sr / T
    toks, owner = [], []                                     # token sequence with word separators
    for i, w in enumerate(words):
        cs = chars(w) or [SEP]
        if i: toks.append(SEP); owner.append(-1)
        toks += cs; owner += [i] * len(cs)
    # Viterbi over the CTC trellis (blank-free path through tokens, blanks/repeats allowed between)
    S = len(toks); NEG = -1e9; tr = np.full((T + 1, S + 1), NEG); tr[0, 0] = 0
    for t in range(T):
        tr[t + 1, 0] = tr[t, 0] + lp[t, BLANK]
        stay = tr[t, 1:] + np.maximum(lp[t, BLANK], lp[t, toks])
        move = tr[t, :-1] + lp[t, toks]
        tr[t + 1, 1:] = np.maximum(stay, move)
    j = S; span = {}                                          # backtrack: frames per token
    for t in range(T, 0, -1):
        if j == 0: break
        st = tr[t - 1, j] + max(lp[t - 1, BLANK], lp[t - 1, toks[j - 1]]); mv = tr[t - 1, j - 1] + lp[t - 1, toks[j - 1]]
        if mv >= st:
            w = owner[j - 1]
            if w >= 0: span.setdefault(w, [t - 1, t - 1]); span[w][0] = t - 1
            j -= 1
        else:
            w = owner[j - 1]
            if w >= 0: span.setdefault(w, [t - 1, t - 1]); span[w][0] = min(span[w][0], t - 1)
    return [(round(span[i][0] * fr, 3), round((span[i][1] + 1) * fr, 3)) if i in span else None for i in range(len(words))]
out = {}
for L in json.load(open('lines.json')):
    say = L.get('say', L['text']).replace('–', ' ').split(); shown = L['text'].split()
    tm = align(f"voices/{L['id']}.wav", say)
    for i, s in enumerate(tm):                                 # fill any gaps from neighbours
        if s is None: tm[i] = tm[i - 1] if i else (0.0, 0.1)
    A, B = [norm(w) for w in shown], [norm(w) for w in say]; res = [None] * len(shown)
    for tag, i0, i1, j0, j1 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag == 'equal':
            for k in range(i1 - i0): res[i0 + k] = tm[j0 + k]
        elif i1 > i0:                                          # e.g. "2" shown for "laba" spoken: share that span
            t0 = tm[j0][0] if j1 > j0 else (tm[j0 - 1][1] if j0 else 0.0); t1 = tm[j1 - 1][1] if j1 > j0 else t0 + .15
            for k in range(i1 - i0): res[i0 + k] = (round(t0 + (t1 - t0) * k / (i1 - i0), 3), round(t0 + (t1 - t0) * (k + 1) / (i1 - i0), 3))
    out[L['id']] = [{'w': w, 't0': a, 't1': b} for w, (a, b) in zip(shown, res)]
    print(L['id'], ' '.join(f"{r['w']}@{r['t0']}" for r in out[L['id']][:6]), flush=True)
json.dump(out, open('voices/words.json', 'w'), ensure_ascii=False, indent=0)
open('voices/words.js', 'w').write('window.WORDS=' + json.dumps(out, ensure_ascii=False) + ';\n')
