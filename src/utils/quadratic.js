export const quadraticValue = (a,b,c,x) => (a*x+b)*x+c

export function quadraticFeatures(a,b,c) {
  if (![a,b,c].every(Number.isFinite)||a===0) throw Error('A quadratic graph requires finite coefficients and a ≠ 0')
  const discriminant=b*b-4*a*c
  const h=-b/(2*a),k=quadraticValue(a,b,c,h)
  const roots=discriminant<0?[]:discriminant===0?[h]:[(-b-Math.sqrt(discriminant))/(2*a),(-b+Math.sqrt(discriminant))/(2*a)].sort((x,y)=>x-y)
  return {discriminant,h,k,roots}
}
