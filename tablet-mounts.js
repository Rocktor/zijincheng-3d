import {M} from './geometry.js'

// Front elevations are in local model metres. A field is the painted rectangle
// inside the gilt rule. Wing and cheek are the OUTER width / field width.
// Rise and drop run from the field centre to the crest and feet, in field
// heights. Dimensions are fits to pictures, never measured artefact sizes.
// docs/tablet-mounts.md lists the sightline and uncertainties for each entry.
// Keep these numbers independent of lettering contours and atlas coordinates.
const fit=(w,h,wing,cheek,rise,drop,reach,tilt=.09,pitch=tilt+.024)=>({
 w,h,wing,cheek,rise,drop,reach,tilt,pitch
})
export const mounts={
 // Outer court, central gates and northern tower.
  4:fit(.796,1.247,2.22,1.68,.692,.837,1.821,.118,.151),
  6:fit(.744,1.096,2.28,1.81,.729,.817,.615,.076,.152),
  9:fit(.813,1.167,2.11,1.62,.681,.805,2.946,.139),
 11:fit(1.658,2.226,1.92,1.52,.715,.828,2.675,.136),
 12:fit(1.384,1.889,2.10,1.55,.704,.823,2.676,.147),
 14:fit(1.289,1.584,2.04,1.52,.685,.803,1.919,.109),
 15:fit(1.288,1.688,2.09,1.50,.678,.762,1.927,.099),
 16:fit(1.428,1.624,1.56,1.31,.697,.803,1.577,.082),
 17:fit(1.012,1.347,2.18,1.49,.646,.887,1.925,.111,.136),
 // Pierced work keeps the same ink coordinate system as solid borders.
 21:fit(1.139,1.608,1.97,1.55,.709,.841,2.953,.142),
 22:fit(.879,1.187,2.19,1.64,.744,.821,1.991,.129),
 23:fit(1.229,1.721,2.43,1.60,.733,.946,2.395,.121),
 // Where a view shows the inscription but cannot fix absolute scale,
 // retain a provisional field. Do not infer scale from character count.
 24:fit(1.448,1.993,1.57,1.31,.668,.736,.512,.095,.174),
 25:fit(1.373,1.836,1.61,1.34,.679,.745,.503,.091,.171),
 26:fit(.757,1.076,2.38,1.79,.799,.973,.591,.112,.178),
 28:fit(.913,1.147,1.79,1.53,.767,.842,.605,.067,.107),
 29:fit(.891,1.153,1.82,1.51,.752,.824,.485,.069,.107),
 30:fit(.578,.807,2.21,1.71,.796,.951,.503,.089,.142),
 44:fit(1.148,1.489,1.79,1.38,.648,.761,.466,.078,.133),
 45:fit(1.137,1.587,2.01,1.45,.676,.912,.543,.072,.127),
 46:fit(.441,.769,2.56,1.84,.724,.963,.718,.198),
 47:fit(.459,.811,2.36,1.78,.726,.923,.712,.207),
 49:fit(.749,1.096,2.37,1.81,.831,.841,.588,.089,.132),
 51:fit(.704,.796,2.02,1.51,.635,.819,.887,.076,.141),
 52:fit(.514,.581,1.92,1.44,.666,.799,.746,.076,.143),
 53:fit(.506,.582,1.77,1.55,.703,.795,.746,.076,.143),
 54:fit(.543,.681,1.86,1.48,.702,.837,1.301,.098),
 55:fit(.529,.669,1.83,1.46,.698,.838,1.299,.094),
 56:fit(.440,.559,2.03,1.47,.671,.876,.397,.135),
 57:fit(.537,.781,2.35,1.74,.695,1.012,1.124,.124,.109),
 58:fit(.533,.851,2.38,1.76,.709,.936,1.123,.126,.112),
 59:fit(.422,.795,2.72,1.82,.779,.974,.768,.143),
 60:fit(.339,.553,1.37,1.37,.575,.575,.347,.129),
 61:fit(.314,.395,1.91,1.57,.727,.902,.352,.113,.161),
 62:fit(.227,.345,2.52,1.88,.776,.989,.398,.151,.196),
 63:fit(.472,.721,2.16,1.65,.736,.938,.419,.151,.213),
 64:fit(1.405,.555,1.45,1.31,.846,1.039,.406,.088,.129)
}

// Move only the material outside the reveal. The letter edges never move
// as the wing is widened, nor does a different font move a mounting point.
export function carvingScale(profile,x,y,side,sharp){
 const {wing,cheek,rise,drop}=profile
 // The upper scroll and side cheek do not share the same flare.
 const neck=Math.min(1,Math.max(0,(y-.54)/.074))
 const f=(cheek*.5-.499)/.276*(1-neck)+(wing*.5-.499)/.386*neck
 const ratio=side>0?(rise-.499)/.21:(drop-.499)/(sharp?.296:.337)
 return [x+Math.max(0,x-.499)*(f-1),y+Math.max(0,y-.499)*(ratio-1)]
}


// A rod has an open end. Close the revealed face and its gilt annulus
// on the host transom so that they stay put when the board changes LOD.
export function studFace(g,x,y,z,r,n,red,gold){
 const p=(i,k,h)=>[x+Math.cos(i*2*Math.PI/n)*k*r,y+Math.sin(i*2*Math.PI/n)*k*r,z+h]
 const normal=[0,0,1]
 for(let i=0;i<n;i++){
   const A=p(i,.819,.004),B=p(i+1,.819,.004)
   g.quad(p(i,1,0),A,B,p(i+1,1,0),gold,M.foil,undefined,1,normal)
   g.tri([x,y,z+.004],B,A,red,M.wood,undefined,1,normal)
 }
}
