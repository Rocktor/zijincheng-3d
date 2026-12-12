// Atlas coordinates in the original, rectified panels. The same domains drive
// the mesh and its optional close-range material. See CREDITS.html#gold.
export const TW=1280,TH=1944
export const tiles={
 centre:[8,8,320,304],oneL:[344,8,201,263],oneR:[568,8,201,267],
 twoR:[791,8,143,534],twoL:[953,8,143,534],three:[1116,8,148,523],
 cap:[8,333,337,66],end:[365,333,245,64],lip:[629,332,132,56],
 plaque:[8,420,207,151],rinceau:[240,419,252,63],step:[241,497,457,44],
 rail:[7,592,868,167],beads:[8,800,1034,53],foot:[8,874,224,30],
 blue:[895,594,238,48],skirt:[895,664,244,66],blue2:[895,742,250,30],
 lacquer:[508,417,222,55],small:[1150,587,114,164],
 vault:[8,920,814,795],coffer:[1014,1391,255,241],facing:[1014,1650,255,66],
 runner:[836,920,434,453],seal:[847,1523,127,143],veil:[847,1391,150,98],beam:[8,1731,1262,199]
}

export function uvAt(key,y=0,t=1){
 const [X,Y,W,H]=tiles[key]
 return [(X+1.4)/TW,(Y+1.4+y*(H-2.8))/TH,(X+W-1.4)/TW,(Y+1.4+t*(H-2.8))/TH]
}
