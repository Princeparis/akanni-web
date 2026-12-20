const contours = [
  'M-40 307C148 340 183 146 373 176S600 348 754 254 914 83 1130 135',
  'M-40 325C145 364 197 169 371 197S596 370 762 274 924 103 1130 157',
  'M-40 344C132 378 204 191 366 218S589 395 774 295 936 128 1130 181',
  'M-40 366C136 397 208 216 365 240S593 420 788 317 954 152 1130 205',
  'M-40 390C142 422 220 244 366 264S601 446 807 344 967 179 1130 228',
  'M-40 417C141 449 233 276 374 292S615 471 821 374 982 209 1130 253',
  'M-40 445C146 480 247 308 381 322S620 496 834 405 995 242 1130 283',
  'M-40 476C154 515 264 346 399 355S642 522 849 439 1010 274 1130 315',
]
const copy = [
  'Opening the atlas',
  'Loading the spatial edition',
  'Assembling the city',
  'The city is ready',
]
export function IbadanThreshold({ stage, onRead }: { stage: number; onRead?: () => void }) {
  return (
    <div className="ibadan-threshold" data-stage={stage}>
      <svg
        className="ibadan-threshold-map"
        viewBox="0 0 1080 600"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g className="ibadan-threshold-contours">
          {contours.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <path
          className="ibadan-threshold-route"
          pathLength="1"
          d="M98 447 213 382 319 331 409 343 526 258 625 281 725 209 829 230 977 151"
        />
        <g className="ibadan-threshold-nodes">
          <circle cx="213" cy="382" r="4" />
          <circle cx="409" cy="343" r="4" />
          <circle cx="625" cy="281" r="4" />
          <circle cx="829" cy="230" r="4" />
        </g>
      </svg>
      <div className="ibadan-threshold-top" aria-hidden="true">
        <span>RAYAB FIELD ATLAS</span>
        <span>01 / ÌBÀDÀN</span>
      </div>
      <div className="ibadan-threshold-center">
        <span className="ibadan-threshold-kicker">A CITY MADE AND REMADE</span>
        <span className="ibadan-threshold-word" aria-hidden="true">
          Ìbàdàn
        </span>
      </div>
      <div className="ibadan-threshold-bottom">
        <div>
          <p role="status" aria-live="polite">
            {copy[stage]}
          </p>
          <div className="ibadan-threshold-meter" aria-hidden="true">
            {copy.map((label, index) => (
              <i key={label} data-filled={index <= stage} />
            ))}
          </div>
        </div>
        {onRead && (
          <button onClick={onRead}>
            Read without 3D <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>
    </div>
  )
}
