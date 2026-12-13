import miles from './assets/miles-reference.jpg';

// All costumes share the standing pose and shoulder pivot from the hooded artwork.
const pose = {
  art: { src: miles, width: 486, height: 630 },
  frame: [95, 130, 330, 470],
  shoulder: [273, 337], hand: [342, 240], swing: 52,
  body: 'M233 143Q244 146 263 166Q297 197 321 245Q334 277 278 319L270 330L276 370Q295 381 290 400L295 412L279 421Q279 428 285 438Q295 452 295 471L281 476L287 513L293 514L297 545L314 555L333 562L335 570Q329 577 253 575L246 547L246 530L249 526L250 480L227 485L223 532L219 581Q192 594 159 587Q152 581 164 573L175 557L181 527L187 523L194 484Q178 481 169 472L185 429L176 425L178 397Q141 400 141 381Q137 368 156 351L179 325Q146 319 136 306L131 280Q92 265 116 234L134 199Q149 173 181 161Z',
  arm: 'M265 326L280 319Q298 324 320 321Q309 309 325 300L326 289Q321 284 329 270L330 253Q339 230 347 238Q353 244 343 258L365 256Q377 260 368 274L364 286L357 289L356 301Q370 312 356 325L345 353Q329 364 272 353L265 348Z',
};

export const characters = [
  { ...pose, name: 'Hooded Miles' },
  { ...pose, name: 'Miles', filter: 'saturate(1.35) brightness(.9)' },
  { ...pose, name: 'Peter', filter: 'saturate(1.4)' },
  { ...pose, name: 'Peter B', filter: 'hue-rotate(210deg) saturate(.7)' },
  { ...pose, name: 'Noir', filter: 'grayscale(1) contrast(1.15)' },
  { ...pose, name: 'Ham', filter: 'hue-rotate(-22deg)' },
];
