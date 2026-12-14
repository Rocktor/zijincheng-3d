// Half elevations drawn from the sources in docs/axis-ink.md and
// docs/tablet-mounts.md. Each is its own local drawing grid. Mounting
// dimensions and physical thickness stay independent of the handwriting.
// box: centre x, right of reveal, top & bottom, outer x, crest, foot.
// Outline moves clockwise from the centre top, along the cheek, to the
// centre bottom. The other half is reflected where the photographs are
// oblique. Carved strokes are raised timber or paint, never screen lines.
export const profiles={
 4:{
  box:[164,235,67,296,320,20,379],colors:[0x7e473c,0xd69e86,0x68342f,0x50302a],
  outline:`164 26 176 28 191 33 204 38 210 40 220 34 229 34 238 39 243 40 254 34 270 25 282 20 299 23 315 30 320 40 316 50 305 57 289 63 277 64 272 72
  278 83 276 95 269 101 273 106 276 113 275 120 279 126 279 139 283 149 284 161 287 176 287 207 283 224 280 237 280 244 276 252 276 260 272 267 271 275 277 284 278 294 274 301 265 308
  278 325 286 343 284 353 273 370 269 379 258 376 246 364 238 344 237 334 230 341 220 339 211 329 207 325 201 333 194 337 182 344 173 348 164 350`,
  cuts:[
   '234 67 246 57 269 41 275 47 268 54 269 68 262 78 265 91 260 99 252 101 248 92 252 86 257 90',
   '236 66 210 59 213 51 224 45 233 50 230 55 224 54 225 51',
   '235 297 250 308 264 322 271 328 262 337 244 331 233 322 224 330 216 322 220 315 225 318',
   '237 295 245 284 254 278 264 281 270 291 266 298 257 300 253 294 260 289 262 293',
   '264 103 268 111 266 118 270 128 269 143 274 151 274 162 277 177 277 206 274 226 269 237 269 246 264 258 264 269 257 277'
  ]
 },
 6:{
  box:[151,205,46,208,279,7,279],colors:[0x811f1b,0xd09654,0x762421,0xc7964e],
  outline:`151 7 157 10 165 11 174 16 184 18 188 23 196 19 202 20 207 24 217 19 234 10 244 9 251 13 267 16 276 19 279 28 277 36 271 41 254 43 233 43 229 49
  234 55 233 64 227 69 222 70 226 78 226 88 232 89 232 100 237 102 237 113 244 114 246 120 246 142 242 148 237 148 237 161 231 163 230 173 226 176 225 185 221 191 230 197 233 204 229 211 223 215
  229 222 236 224 238 233 245 237 244 254 238 267 224 278 213 277 209 270 202 256 201 244 192 247 183 241 177 236 174 242 168 246 158 248 151 255`,
  cuts:[
   '205 46 219 33 243 18 239 30 226 43 226 49 232 54 230 64 223 66 218 61 218 56 224 56 225 60',
   '206 44 186 36 180 31 187 27 193 32 199 30 200 26',
   '205 208 217 222 233 241 222 239 209 233 203 235 202 243 194 241 188 235 191 229 196 230 196 234',
   '206 207 215 199 222 195 228 200 226 206 221 209 218 204 222 201',
   '221 71 224 80 223 88 229 90 229 100 234 103 234 114 240 116 241 143 234 146 232 158 228 161 226 172 222 174 222 182 217 189'
  ]
 },
 9:{
  box:[174,249,47,260,335,5,317],colors:[0x6e5144,0xaa8569,0x654734,0x75523a],
  outline:`174 5 190 8 199 11 205 16 217 17 224 15 233 10 240 12 244 17 258 16 276 7 287 6 303 9 321 13 332 18 335 30 329 38 311 41 296 42 286 40 283 50
  291 59 294 67 290 74 280 81 285 92 291 101 292 115 297 120 297 135 302 144 304 163 302 175 297 182 297 196 291 202 291 217 286 224 284 236 293 246 294 254 290 259 282 263
  286 270 292 280 295 298 289 317 279 311 268 296 257 291 248 290 240 302 231 304 220 291 215 291 209 296 199 299 191 304 174 309`,
  cuts:['250 47 267 32 285 22 282 36 274 46 277 58 284 66 280 74 274 72 271 66 276 65',
   '248 46 230 39 221 35 224 28 232 26 235 31 231 33',
   '249 260 262 275 276 294 258 286 242 282 237 291 229 294 222 286 226 281 231 285',
   '251 260 269 248 279 246 281 250 278 256 273 252']
 },
 11:{
  box:[127,168,70,185,211,44,222],colors:[0x69241f,0xb0783b,0x622a20,0xd1a14e],
  outline:`127 44 137 46 146 49 153 53 161 50 168 52 174 51 186 45 197 46 207 49 211 54 209 60 201 64 187 69 184 74
  188 79 184 84 181 86 184 92 184 99 187 103 187 108 190 112 191 118 193 124 193 133 191 141 190 147 187 151 187 158 183 164 182 170 188 176 188 181 184 185
  189 194 194 205 193 213 186 221 181 222 174 215 170 206 163 202 156 205 151 200 140 203 127 206`,
  cuts:['168 70 177 61 188 53 185 63 180 69 184 75 181 82 176 81 177 76 180 77',
   '168 185 179 194 187 205 178 203 167 199 161 203 156 201 154 196 159 195 161 198',
   '168 184 175 175 181 175 182 180 178 182 177 179']
 },
 17:{
  box:[163,223,70,262,305,26,337],colors:[0x771d17,0xecab5f,0x841f16,0xf0be69],
  outline:`163 26 175 28 193 34 202 38 211 34 220 39 231 33 249 26 261 27 276 30 288 35 300 40 305 47 301 57 285 65 253 71 249 79
  253 87 253 98 247 106 248 115 249 137 252 151 253 179 250 196 246 212 243 232 246 244 241 252 243 264
  248 278 248 292 245 311 240 324 235 334 229 337 223 332 219 314 217 294 217 285 209 287 201 284 194 285 186 289 173 292 163 294`,
  apron:[0x99776b,'163 288 171 287 184 283 191 280 198 275 204 276 210 280 217 279 223 282 235 282'],
  cuts:['223 70 236 51 250 34 245 54 242 78 247 87 245 99 239 100 237 95 241 90 242 94',
   '224 70 239 51 250 34 245 35 239 38',
   '217 261 229 274 236 283 224 281 212 283 205 277 200 279 201 282 205 281',
   '217 262 232 282 240 287 240 273 237 253 232 245 234 238 240 237 239 244 236 243',
   '242 110 244 131 247 149 248 177 245 193 242 207 239 230 236 235']
 },
 // Taihemen side gates. The upper outline rolls inward twice over the
 // field. The narrow bottom rail clears the two inner pins. The ends
 // outside the crop and the return depth remain estimates.
 24:{
  box:[0,58,0,171,82,-36,196],colors:[0x76201c,0xf0c57c,0x862b1e,0xeab25d],
  outline:`0 -34 11 -34 17 -32 24 -29 29 -30 34 -28 37 -24 39 -19 44 -17 49 -20 51 -26 54 -31 59 -29 65 -31 71 -35 80 -36 82 -33 79 -25 76 -15 74 -8 73 7
  72 17 69 22 69 28 72 33 73 43 75 58 76 84 76 100 74 119 72 129 69 138 70 144 73 153 74 164 75 180 74 192 70 196 65 194 62 184 60 181
  45 181 40 179 36 177 31 176 26 177 20 179 15 180 0 180`,
  cuts:[
   '58 0 68 -13 77 -27 75 -15 71 2 71 15 68 20 64 20 63 17 65 15',
   '38 -24 39 -19 44 -17 49 -20 50 -25 49 -29 46 -30 43 -28 43 -25 46 -25',
   '58 171 68 179 70 191 66 189 64 183',
   '72 128 70 134 65 138 64 143 66 146 69 145 69 141 67 142',
   '70 26 71 37 73 61 74 82 74 98 72 117 70 130'
  ]
 },
 25:{
  box:[0,60,0,176,76,-35,198],colors:[0x781d18,0xedbe73,0x842519,0xe9aa52],
  outline:`0 -33 14 -33 19 -31 24 -28 31 -29 35 -26 38 -21 42 -16 47 -16 52 -21 53 -27 56 -31 61 -27 66 -28 72 -33 75 -35 76 -33 76 -25 75 -11 75 6
  73 17 71 21 72 25 74 28 74 45 75 68 75 93 75 117 74 133 71 141 70 148 73 151 74 163 75 181 74 194 70 198 65 195 63 187 60 186
  43 186 39 184 35 182 31 181 27 181 23 183 17 186 0 186`,
  cuts:[
   '60 0 68 -12 74 -29 73 -12 72 8 70 15 67 20 65 19 66 16',
   '37 -23 42 -16 47 -16 51 -20 51 -27 49 -30 46 -30 43 -27 44 -24 47 -25',
   '60 176 69 184 70 193 66 191 64 185',
   '73 134 71 140 66 145 66 150 68 151 70 149 69 147',
   '72 27 72 47 73 67 73 94 73 112 72 132'
  ]
 },
 45:{
  box:[147,210,51,227,276,16,301],colors:[0x701e1b,0xc9743a,0x8e261b,0xe4ac53],
  outline:`147 17 158 19 175 24 181 22 188 24 195 25 213 18 225 16 238 20 250 20 261 25 272 27 276 34 272 42 257 47 232 50 232 56
  237 64 236 73 230 79 231 88 232 97 237 120 238 148 235 177 231 198 234 203 235 211 231 216
  238 233 242 248 241 270 236 290 230 300 224 299 218 284 216 259 214 247 210 244 203 247 196 245 190 246 170 248 160 249 147 250`,
  apron:[0x987569,'147 244 158 243 178 242 188 236 196 235 201 238 211 239 223 242 228 244'],
  cuts:['210 51 223 36 235 26 233 43 227 56 234 65 231 73 224 72 221 65 225 62 229 67',
   '211 51 200 34 191 27 184 28 185 33 190 33',
   '209 227 232 247 213 239 201 240 195 236 189 236 187 240 192 242',
   '210 226 218 213 222 207 229 205 231 211 227 215 224 212']
 },
 64:{
  box:[175,283,55,138,337,20,194],colors:[0x56443f,0x996d5b,0x594036,0x805544],
  outline:`175 27 202 30 216 35 230 35 247 37 269 39 284 34 295 37 310 28 320 26 332 34 337 41 333 49 321 53 300 55
  310 60 318 66 315 76 308 81 315 87 324 98 326 108 321 115 307 122 303 126 310 135 310 141 304 147
  314 159 316 173 311 182 298 193 284 194 277 187 269 169 258 165 253 157 238 161 214 166 196 171 175 175`,
  cuts:['283 55 300 44 316 37 310 47 297 56 309 65 306 73 299 75 295 70 302 67 304 69',
   '282 139 295 153 303 166 291 162 278 157 269 162 262 158 260 152 266 150 270 154',
   '282 139 292 128 301 133 302 140 298 143 294 139 297 135']
 }
}

import {M,sides,sub,cross,norm,mul,clamp} from './geometry.js'
import {sculpt} from './ceramic.js'

// The opening packet uses the exact same crest, scallops and feet as
// the live mesh, without the small returning edges and projecting ribs.
const points=s=>s.split(/\s+/).reduce((arr,x,j)=>{if(j%2)arr.at(-1).push(+x);else arr.push([+x]);return arr},[])
export function profiledFrame(g,l,w,h,i,fit,board,curve){
 const draft=profiles[i]
 if(!draft)return false
 const [centre,right,top,bottom,wing,crown,base]=draft.box
 const [back,fillet,channel,ribbon]=draft.colors
 const Z=Math.min(w,h),faded=i===4||i===9||i===64
 const scale=([x,y])=>{
   const u=x<=right?.5*(x-centre)/(right-centre):.5+(x-right)*(fit.wing-1)/2/(wing-right)
   const v=y<top?.5+(top-y)*(fit.rise-.5)/(top-crown):y>bottom?-.5-(y-bottom)*(fit.drop-.5)/(base-bottom):.5-(y-top)/(bottom-top)
   return [u,v]
 }
 const detail=l===3?3:l===2?2:1
 const edge=curve(points(draft.outline).map(scale),detail)
 const {thread}=sculpt(g,1,l,M.foil)
 const main=[0,0,1]
 for(const side of sides){
   // Join the outer contour to the inside of the reveal. The straight
   // runs behind the lip are hidden by the rectangular moulding.
   const ring=(f,z)=>edge.map(([x,y])=>{
     const u=x+f*(Math.min(x,.491)-x),v=y+f*(clamp(y,-.491,.491)-y)
     return [w*side*u,h*v,Z*z]
   })
   const band=(p,q,col,mat,ao=1,flat=false)=>{
     for(let k=1;k<p.length;k++){
       let n=flat?main:norm(cross(sub(q[k-1],p[k-1]),sub(p[k],p[k-1])))
       if(n[2]<0)n=mul(n,-1)
       if(q[k-1][0]===q[k][0]&&q[k-1][1]===q[k][1])
         g.tri(p[k-1],p[k],q[k],col,mat,undefined,ao,n)
       else g.quad(p[k-1],p[k],q[k],q[k-1],col,mat,undefined,ao,n)
     }
   }
   const brow=ring(0,.005),lip=ring(.109,.021),inside=ring(1,-.016)
   if(!l){
     band(brow,lip,fillet,M.foil,.963,true)
     band(lip,inside,board,M.vermilion,1,true)
     continue
   }
   const ledge=ring(.04,.018),fillet2=ring(.167,.003),flat=ring(.238,-.007)
   band(ring(.002,-.133),brow,back,M.vermilion,.87)
   band(brow,ledge,fillet,M.vermilion,.98)
   band(ledge,lip,fillet,M.vermilion)
   band(lip,fillet2,channel,M.vermilion)
   band(fillet2,flat,board,M.vermilion)
   band(flat,inside,board,M.vermilion,1.01,true)
   // The two Wenhua boards have a recessed, worn apron above the feet.
   // Its curved lower lip is separate from the two long red pendants.
   if(draft.apron){
     const [hue,stroke]=draft.apron
     const lower=curve(points(stroke).map(scale),detail).map(([u,v])=>[side*u*w,v*h,.012*Z])
     const rightRatio=.497*w/Math.abs(lower.at(-1)[0])
     const top=lower.map(([x])=>[x*rightRatio,-.505*h,.011*Z])
     band(top,lower,hue,M.board,1,true)
   }
   if(l<2)continue
   const pen=(path,r,c,ends=.4)=>thread(path,r*Z,c,ends,l===3?7:5,1)
   pen(ring(.076,.026),faded?.006:.008,fillet,.88)
   if(l===3)pen(ring(.181,.014),.004,channel,.87)
   for(const [j,cut] of draft.cuts.entries()){
     const s=curve(points(cut).map(scale),l===3?4:2)
     const radius=j===0?.013:j===4?.006:i===64?.008:.01
     const path=(z,du=0)=>s.map(([u,v])=>[(u+du)*side*w,v*h,z*Z])
     pen(path(.016),radius*1.53,channel,.63)
     pen(path(.016+radius),radius,ribbon,.53)
     if(l===3)pen(path(.021+radius*1.52,-radius*.49*Z/w),radius*.21,fillet)
   }
 }
 return true
}
