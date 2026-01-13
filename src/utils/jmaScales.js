// Japan Meteorological Agency (JMA) Scales

export const RAIN_SCALE = [
    { min: 0, max: 3, label: "小雨 (Light Rain)", description: "傘がなくてもなんとかなる程度 (Can manage without umbrella)" },
    { min: 3, max: 10, label: "本降り (Moderate Rain)", description: "傘が必要。水たまりができる (Umbrella needed, puddles form)" },
    { min: 10, max: 20, label: "やや強い雨 (Heavy Rain)", description: "ザーザー降る。地面からの跳ね返りで足元が濡れる (Pours, feet get wet)" },
    { min: 20, max: 30, label: "強い雨 (Strong Rain)", description: "傘をさしていても濡れる (Get wet even with umbrella)" },
    { min: 30, max: 50, label: "激しい雨 (Violent Rain)", description: "バケツをひっくり返したよう。道路が川のようになる (Like a bucket overturned)" },
    { min: 50, max: 80, label: "非常に激しい雨 (Very Violent Rain)", description: "滝のように降る。車の運転は危険 (Like a waterfall, driving dangerous)" },
    { min: 80, max: 999, label: "猛烈な雨 (Torrential Rain)", description: "息苦しくなるような圧迫感。災害の恐れ (Suffocating pressure, disaster risk)" },
];

export const WIND_SCALE = [
    { min: 0, max: 5, label: "軟風 (Light Breeze)", description: "木の葉が動く (Leaves rustle)" },
    { min: 5, max: 10, label: "疾風 (Fresh Breeze)", description: "葉のある灌木が揺れる (Small trees sway)" },
    { min: 10, max: 15, label: "強風 (Strong Breeze)", description: "電線が鳴る。傘が差しにくい (Wires whistle, hard to use umbrella)" },
    { min: 15, max: 20, label: "非常に強い風 (Very Strong Wind)", description: "風に向かって歩けない (Cannot walk against wind)" },
    { min: 20, max: 30, label: "暴風 (Storm)", description: "何かにつかまっていないと立っていられない (Cannot stand without holding on)" },
    { min: 30, max: 999, label: "猛烈な風 (Violent Storm)", description: "屋外での行動は極めて危険 (Extremely dangerous outside)" },
];

export function getRainLabel(amount) {
    const match = RAIN_SCALE.find(s => amount >= s.min && amount < s.max);
    return match ? match.label : "規格外";
}

export function getWindLabel(speed) {
    const match = WIND_SCALE.find(s => speed >= s.min && speed < s.max);
    return match ? match.label : "規格外";
}
