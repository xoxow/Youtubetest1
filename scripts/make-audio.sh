#!/usr/bin/env bash
# BGM·효과음을 ffmpeg로 직접 합성한다 → 외부 음원 라이선스 문제 없음. 결과는 public/audio/
set -euo pipefail
OUT=public/audio
mkdir -p "$OUT"
SR=44100

# BGM 40초: 저음 패드 + 4분음 킥 + 아르페지오(2초 뒤 등장, 점점 커짐). 양 끝은 페이드(루프용)
PAD='0.10*(sin(2*PI*110*t)+0.7*sin(2*PI*164.81*t)+0.55*sin(2*PI*220*t)+0.4*sin(2*PI*261.63*t)*(0.5+0.5*sin(2*PI*0.1*t))+0.3*sin(2*PI*329.63*t)*(0.5+0.5*sin(2*PI*0.07*t+1)))'
KICK='0.42*sin(2*PI*(48+70*exp(-mod(t,0.5)*30))*mod(t,0.5))*exp(-mod(t,0.5)*9)*gte(t,2)'
ARP='0.07*min(1,max(0,(t-2)/6))*sin(2*PI*440*(eq(mod(floor(t*4),4),0)+1.1892*eq(mod(floor(t*4),4),1)+1.4983*eq(mod(floor(t*4),4),2)+1.1892*eq(mod(floor(t*4),4),3))*t)*exp(-mod(t,0.25)*14)'
ffmpeg -v error -y -f lavfi -i "aevalsrc=exprs='${PAD}+${KICK}+${ARP}':s=${SR}:d=40" \
  -af "lowpass=f=5000,aecho=0.8:0.6:120:0.25,afade=t=in:d=0.4,afade=t=out:st=38.6:d=1.4,aformat=channel_layouts=stereo" "$OUT/bgm-pad.wav"

# 단계 전환 '틱'
ffmpeg -v error -y -f lavfi -i "aevalsrc=exprs='0.55*sin(2*PI*1500*t)*exp(-t*40)+0.3*sin(2*PI*2250*t)*exp(-t*55)':s=${SR}:d=0.25" \
  -af "aformat=channel_layouts=stereo" "$OUT/tick.wav"

# 장면 전환 '휙' (시드 고정 노이즈)
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.8:c=pink:seed=7:a=0.5:r=${SR}" \
  -af "highpass=f=300,lowpass=f=3000,afade=t=in:d=0.35,afade=t=out:st=0.35:d=0.45,aformat=channel_layouts=stereo" "$OUT/whoosh.wav"

# 클라이맥스 '쿵'
ffmpeg -v error -y -f lavfi -i "aevalsrc=exprs='0.9*sin(2*PI*(38+90*exp(-t*7))*t)*exp(-t*2.2)':s=${SR}:d=1.8" \
  -af "aformat=channel_layouts=stereo" "$OUT/boom.wav"

ls -la "$OUT"
