export function observable(initial){
  let value = initial;
  const subs = new Set();
  return {
    get:()=>value,
    set:(v)=>{ value=v; subs.forEach(fn=>fn(value)); },
    subscribe:(fn)=>{ subs.add(fn); fn(value); return ()=>subs.delete(fn); }
  };
}
