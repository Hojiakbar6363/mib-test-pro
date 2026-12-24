// Har bir moddaga alohida och rang: "oltin burchak" qadami qo‘shni moddalarni keskin farqlaydi.
export function articleColor(index) {
  const hue = Math.round((index * 137.508) % 360);
  const light = [93, 89, 95][index % 3];
  return { '--tint': `hsl(${hue} 75% ${light}%)`, '--edge': `hsl(${hue} 55% 48%)` };
}
