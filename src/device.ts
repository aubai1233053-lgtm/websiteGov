// Keep the live show on phones. Base the budget on the short edge so rotation
// retains the same GPU resources. The venue output keeps its original profile.
export const handheld=(!!import.meta.env.VITE_PUBLIC||location.pathname.replace(/\/$/,'')!=='/show')&&
 (Math.min(innerWidth,innerHeight)<=740||matchMedia('(pointer:coarse) and (max-width: 1366px)').matches)
export const reflectionScale=handheld?.5:1
