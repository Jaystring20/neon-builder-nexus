"""Sound-cue layer for the PTC films. Cues are placed on measured picture events:
card entries (scene detection says where the picture changes), kinetic words, the logo, and quiet ticks on loud cuts.
Sounds: uisfx (MIT code, CC0 audio), cinematic and mechanical packs. Usage: sfx_layer.py FILM.mp4 OUT_PREFIX"""
import sys, subprocess, re, json, numpy as np, soundfile as sf
ROOT="/home/user/clipwing/skills/skills/real-sfx/vendor/node_modules/uisfx/sounds/"
SR=48000; TOTAL=88.05
film, out = sys.argv[1], sys.argv[2]
# 1) measured cut times from the picture (scene change score)
r=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",film,"-vf","scdet=threshold=8","-an","-f","null","-"],capture_output=True,text=True)
cuts=sorted({round(float(m),3) for m in re.findall(r"lavfi\.scd\.time: ?([\d.]+)", r.stderr+r.stdout)})
cuts=[c for c in cuts if 0.5<c<TOTAL-1]
# 2) cue plan: (time, cue file, gain dB)
CARDS=[(0,None),(2.31,"tenyears"),(6.83,"canada"),(30.62,"four"),(38.78,"reach"),(42.99,"lagos"),(47.25,"program1"),
       (49.75,"program2"),(66.77,"learn"),(67.45,"grow"),(69.51,"havefun"),(71.25,"walls"),(78.25,"promise"),(85.20,"logo")]
plan=[]
for t,k in CARDS:
    if k is None: continue
    if k in ("learn","grow","havefun","walls"): plan.append((t,"cinematic/snap.mp3",-9))
    elif k=="logo": plan.append((t,"cinematic/level-up.mp3",-6))
    else: plan.append((t,"cinematic/swipe.mp3",-8))
# quiet ticks on cuts inside the loud section (where the voice carries energy), skipping the card entries
for c in cuts:
    if 58<=c<=82 and all(abs(c-t)>0.12 for t,_,_ in plan):
        plan.append((c,"mechanical/snap.mp3",-20))
plan.sort()
# 3) render the sound track
track=np.zeros((int(TOTAL*SR)+SR,2),np.float32); cache={}
for t,f,g in plan:
    if f not in cache:
        cache[f]=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",ROOT+f,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).reshape(-1,2)
    s=cache[f]*10**(g/20); i=int(t*SR); n=min(len(s),len(track)-i); track[i:i+n]+=s[:n]
sf.write(out+"_sfx.wav",track[:int(TOTAL*SR)],SR,subtype="PCM_24")
json.dump({"cuts_measured":cuts,"cues":plan},open(out+"_cues.json","w"),indent=1)
print(f"cuts measured: {len(cuts)} | cues placed: {len(plan)} ({sum(1 for p in plan if 'mechanical' in p[1])} ticks)")
