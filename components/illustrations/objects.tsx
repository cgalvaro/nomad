import { Drop, Frame, Ground, type IllProps } from "./kit";

/* ---------- Passport ---------- */
export function Passport(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={50} />
          <g transform="rotate(-6 100 100)">
            <Drop x={52} y={26} w={96} h={140} rx={10} r={r} />
            <rect x={56} y={30} width={96} height={140} rx={10} fill="#f3f4ff" />
            <rect x={52} y={26} width={96} height={140} rx={10} fill={r("navy")} />
            <rect x={52} y={26} width={96} height={140} rx={10} fill={r("sheen")} />
            <rect x={58} y={26} width={4} height={140} fill="#000" opacity=".18" />
            <rect x={64} y={40} width={72} height={112} rx={6} stroke="#c3c6f7" strokeOpacity=".35" strokeWidth="1.5" />
            <circle cx={100} cy={86} r={26} fill={r("violet")} />
            <circle cx={100} cy={86} r={26} stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
            <ellipse cx={100} cy={86} rx={11} ry={26} stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
            <path d="M74 86h52M78 72h44M78 100h44" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
            <rect x={78} y={124} width={44} height={6} rx={3} fill="#c3c6f7" opacity=".85" />
            <rect x={86} y={136} width={28} height={4} rx={2} fill="#c3c6f7" opacity=".5" />
            <circle cx={100} cy={50} r={3} fill="#3dd68c" />
          </g>
        </g>
      )}
    </Frame>
  );
}

/* ---------- Visa sticker inside an open passport ---------- */
export function Visa(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={78} />
          <Drop x={16} y={46} w={168} h={112} rx={8} r={r} />
          <path d="M100 46H24a8 8 0 0 0-8 8v96a8 8 0 0 0 8 8h76z" fill="#f3f4ff" />
          <path d="M100 46h76a8 8 0 0 1 8 8v96a8 8 0 0 1-8 8h-76z" fill={r("paper")} />
          <rect x={99} y={46} width={2} height={112} fill="#13155e" opacity=".12" />
          <path d="M28 72h56M28 82h44M28 92h50M28 102h36" stroke="#c3c6f7" strokeWidth="3" strokeLinecap="round" />
          <g transform="rotate(4 140 100)">
            <rect x={108} y={62} width={68} height={58} rx={6} fill={r("blue")} />
            <rect x={108} y={62} width={68} height={58} rx={6} fill={r("sheen")} />
            <rect x={112} y={66} width={60} height={50} rx={4} stroke="#fff" strokeOpacity=".4" />
            <rect x={116} y={72} width={18} height={22} rx={3} fill="#fff" opacity=".85" />
            <circle cx={125} cy={80} r={4.5} fill="#7a6dff" />
            <path d="M117 94c1-6 15-6 16 0z" fill="#7a6dff" />
            <path d="M140 74h26M140 82h20M140 90h24" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeOpacity=".9" />
            <rect x={116} y={102} width={52} height={6} rx={3} fill="#3dd68c" />
          </g>
          <g transform="rotate(-14 70 134)">
            <circle cx={70} cy={134} r={17} stroke="#6a5cff" strokeWidth="3" opacity=".8" />
            <circle cx={70} cy={134} r={11} stroke="#6a5cff" strokeWidth="1.5" opacity=".6" />
            <path d="M63 134l5 5 9-10" stroke="#6a5cff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".85" />
          </g>
        </g>
      )}
    </Frame>
  );
}

/* ---------- TIE residence card ---------- */
export function ResidenceCard(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g transform="rotate(-6 100 100)">
          <Drop x={22} y={52} w={156} h={98} rx={14} r={r} />
          <rect x={22} y={52} width={156} height={98} rx={14} fill={r("lav")} />
          <path d="M22 66a14 14 0 0 1 14-14h128a14 14 0 0 1 14 14v18H22z" fill={r("blue")} />
          <rect x={22} y={52} width={156} height={98} rx={14} fill={r("sheen")} />
          <rect x={34} y={59} width={52} height={5} rx={2.5} fill="#fff" opacity=".9" />
          <rect x={34} y={69} width={34} height={4} rx={2} fill="#fff" opacity=".55" />
          <circle cx={162} cy={67} r={7} fill="#3dd68c" />
          <rect x={34} y={96} width={40} height={44} rx={7} fill="#fff" opacity=".85" />
          <circle cx={54} cy={111} r={8} fill="#9a8fff" />
          <path d="M40 138c2-12 26-12 28 0z" fill="#9a8fff" />
          <path d="M86 100h60M86 111h48M86 122h56" stroke="#13155e" strokeOpacity=".28" strokeWidth="4" strokeLinecap="round" />
          <circle cx={152} cy={130} r={13} fill={r("violet")} opacity=".9" />
          <circle cx={152} cy={130} r={13} stroke="#fff" strokeOpacity=".7" />
          <path d="M142 130h20M152 120v20" stroke="#fff" strokeOpacity=".6" />
        </g>
      )}
    </Frame>
  );
}

/* ---------- Padron: house + certificate ---------- */
export function Padron(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={70} />
          <rect x={46} y={80} width={84} height={82} rx={6} fill={r("paper")} />
          <rect x={46} y={80} width={84} height={82} rx={6} fill={r("shade")} opacity=".5" />
          <path d="M36 84l52-44 52 44z" fill={r("violet")} />
          <path d="M36 84l52-44 14 12-46 32z" fill={r("sheen")} />
          <rect x={72} y={116} width={26} height={46} rx={4} fill={r("navy")} />
          <circle cx={92} cy={140} r={2} fill="#3dd68c" />
          <rect x={54} y={94} width={14} height={14} rx={3} fill="#c3c6f7" />
          <rect x={102} y={94} width={14} height={14} rx={3} fill="#c3c6f7" />
          <g transform="rotate(7 142 126)">
            <rect x={111} y={92} width={58} height={74} rx={6} fill="#13155e" opacity=".18" filter={r("soft")} />
            <rect x={108} y={86} width={58} height={74} rx={6} fill="#fff" />
            <path d="M118 102h38M118 112h38M118 122h26" stroke="#c3c6f7" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx={140} cy={144} r={11} fill={r("mint")} />
            <path d="M135 144l4 4 7-8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      )}
    </Frame>
  );
}

/* ---------- Keys ---------- */
export function Keys(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={60} />
          <g transform="rotate(-24 100 100)">
            <rect x={99} y={104} width={14} height={78} rx={4} fill="#13155e" opacity=".2" filter={r("soft")} />
            <circle cx={100} cy={66} r={26} fill={r("violet")} />
            <circle cx={100} cy={66} r={10} fill="#f7f7fc" />
            <rect x={94} y={88} width={12} height={84} rx={4} fill={r("violet")} />
            <path d="M106 140h12v7h-12zM106 154h8v7h-8z" fill="#7a6dff" />
            <circle cx={100} cy={66} r={26} fill={r("sheen")} />
          </g>
          <g transform="rotate(16 100 100)">
            <circle cx={100} cy={64} r={24} fill={r("blue")} />
            <circle cx={100} cy={64} r={9} fill="#f7f7fc" />
            <rect x={94.5} y={84} width={11} height={80} rx={4} fill={r("blue")} />
            <path d="M105 128h11v7h-11zM105 142h8v7h-8z" fill="#2f3cf0" />
            <circle cx={100} cy={64} r={24} fill={r("sheen")} />
          </g>
          <circle cx={100} cy={40} r={11} stroke="#c3c6f7" strokeWidth="5" />
          <g transform="rotate(-8 140 134)">
            <path d="M126 118l14-12 14 12v28a4 4 0 0 1-4 4h-20a4 4 0 0 1-4-4z" fill={r("mint")} />
            <path d="M126 118l14-12 14 12z" fill={r("sheen")} />
            <rect x={136} y={132} width={8} height={18} rx={2} fill="#fff" opacity=".9" />
          </g>
        </g>
      )}
    </Frame>
  );
}

/* ---------- Bank card ---------- */
export function BankCard(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <g transform="rotate(8 100 100)">
            <rect x={30} y={44} width={140} height={90} rx={14} fill={r("navy")} />
          </g>
          <g transform="rotate(-7 100 100)">
            <Drop x={24} y={62} w={152} h={96} rx={14} r={r} />
            <rect x={24} y={62} width={152} height={96} rx={14} fill={r("blue")} />
            <circle cx={150} cy={70} r={50} fill="#fff" opacity=".08" />
            <rect x={24} y={62} width={152} height={96} rx={14} fill={r("sheen")} />
            <rect x={38} y={82} width={26} height={20} rx={5} fill="#e9d8a6" />
            <path d="M38 92h26M51 82v20" stroke="#b79f55" strokeWidth="1.2" opacity=".7" />
            <path d="M76 85a8 8 0 0 1 0 14M82 81a14 14 0 0 1 0 22M88 77a20 20 0 0 1 0 30" stroke="#fff" strokeOpacity=".7" strokeWidth="2.2" strokeLinecap="round" />
            <g fill="#fff" opacity=".9">
              {[42, 52, 62, 72, 88, 98].map((x) => (
                <circle key={x} cx={x} cy={124} r={2.4} />
              ))}
            </g>
            <circle cx={146} cy={132} r={10} fill="#3dd68c" />
            <circle cx={158} cy={132} r={10} fill="#c3c6f7" opacity=".85" />
          </g>
        </g>
      )}
    </Frame>
  );
}

/* ---------- Phone + SIM ---------- */
export function PhoneSim(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={56} />
          <Drop x={56} y={18} w={78} h={150} rx={16} r={r} />
          <rect x={56} y={18} width={78} height={150} rx={16} fill={r("navy")} />
          <rect x={61} y={24} width={68} height={138} rx={12} fill={r("violet")} />
          <rect x={61} y={24} width={68} height={138} rx={12} fill={r("sheen")} />
          <rect x={86} y={28} width={18} height={5} rx={2.5} fill="#13155e" opacity=".6" />
          <path d="M82 70a18 18 0 0 1 26 0M74 62a29 29 0 0 1 42 0" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <circle cx={95} cy={80} r={3.4} fill="#fff" />
          <rect x={72} y={110} width={46} height={7} rx={3.5} fill="#fff" opacity=".85" />
          <rect x={72} y={124} width={30} height={6} rx={3} fill="#fff" opacity=".5" />
          <g transform="rotate(10 150 130)">
            <path d="M130 100h30l12 12v38a4 4 0 0 1-4 4h-38a4 4 0 0 1-4-4v-46a4 4 0 0 1 4-4z" fill="#13155e" opacity=".2" filter={r("soft")} transform="translate(3 6)" />
            <path d="M130 100h30l12 12v38a4 4 0 0 1-4 4h-38a4 4 0 0 1-4-4v-46a4 4 0 0 1 4-4z" fill={r("mint")} />
            <rect x={138} y={120} width={26} height={22} rx={4} fill="#e9d8a6" />
            <path d="M138 131h26M151 120v22" stroke="#b79f55" strokeWidth="1.2" opacity=".7" />
          </g>
        </g>
      )}
    </Frame>
  );
}

/* ---------- Metro card ---------- */
export function MetroCard(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <g transform="rotate(-8 100 100)">
            <Drop x={40} y={34} w={120} h={132} rx={14} r={r} />
            <rect x={40} y={34} width={120} height={132} rx={14} fill={r("paper")} />
            <path d="M40 48a14 14 0 0 1 14-14h92a14 14 0 0 1 14 14v38H40z" fill={r("violet")} />
            <rect x={40} y={34} width={120} height={132} rx={14} fill={r("sheen")} />
            <circle cx={66} cy={64} r={14} fill="#fff" />
            <path d="M58 72V57l8 9 8-9v15" stroke="#6a5cff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M92 58h40M92 68h28" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".85" />
            <path d="M56 130h88" stroke="#c3c6f7" strokeWidth="5" strokeLinecap="round" />
            <path d="M56 130h58" stroke="#6a5cff" strokeWidth="5" strokeLinecap="round" />
            {[56, 85, 114].map((x) => (
              <circle key={x} cx={x} cy={130} r={7} fill="#fff" stroke="#6a5cff" strokeWidth="3.5" />
            ))}
            <circle cx={144} cy={130} r={7} fill={r("mint")} />
            <rect x={56} y={104} width={36} height={6} rx={3} fill="#c3c6f7" />
          </g>
          <path d="M150 52a22 22 0 0 1 0 34M160 44a34 34 0 0 1 0 50" stroke="#6a5cff" strokeWidth="4" strokeLinecap="round" opacity=".45" />
        </g>
      )}
    </Frame>
  );
}

/* ---------- Health insurance card ---------- */
export function HealthCard(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g transform="rotate(5 100 100)">
          <Drop x={26} y={54} w={148} h={96} rx={14} r={r} />
          <rect x={26} y={54} width={148} height={96} rx={14} fill={r("paper")} />
          <path d="M26 68a14 14 0 0 1 14-14h120a14 14 0 0 1 14 14v6H26z" fill={r("blue")} />
          <rect x={26} y={54} width={148} height={96} rx={14} fill={r("sheen")} />
          <circle cx={62} cy={106} r={26} fill={r("mint")} />
          <path d="M62 91v30M47 106h30" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
          <circle cx={62} cy={106} r={26} fill={r("sheen")} />
          <path d="M100 92h56M100 104h44M100 116h50" stroke="#13155e" strokeOpacity=".25" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M100 136h24" stroke="#6a5cff" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
    </Frame>
  );
}

/* ---------- Contract + briefcase ---------- */
export function Contract(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={72} />
          <g transform="rotate(-6 100 86)">
            <rect x={64} y={32} width={72} height={90} rx={6} fill="#fff" />
            <rect x={64} y={32} width={72} height={90} rx={6} fill={r("shade")} opacity=".4" />
            <path d="M76 50h48M76 60h48M76 70h32" stroke="#c3c6f7" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M78 98c6-12 8 6 14-4s6 4 12-2" stroke="#6a5cff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          </g>
          <path d="M80 100v-8a8 8 0 0 1 8-8h24a8 8 0 0 1 8 8v8" stroke="#13155e" strokeWidth="6" strokeLinecap="round" opacity=".7" />
          <rect x={30} y={96} width={140} height={72} rx={14} fill={r("violet")} />
          <path d="M30 118h140v-8a14 14 0 0 0-14-14H44a14 14 0 0 0-14 14z" fill={r("blue")} />
          <rect x={30} y={96} width={140} height={72} rx={14} fill={r("sheen")} />
          <rect x={88} y={112} width={24} height={16} rx={4} fill="#fff" />
          <rect x={95} y={116} width={10} height={8} rx={2} fill="#c3c6f7" />
        </g>
      )}
    </Frame>
  );
}

/* ---------- Social security card ---------- */
export function SocialSecurity(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g transform="rotate(-5 100 100)">
          <Drop x={26} y={54} w={148} h={96} rx={14} r={r} />
          <rect x={26} y={54} width={148} height={96} rx={14} fill={r("lav")} />
          <rect x={26} y={54} width={148} height={96} rx={14} fill={r("sheen")} />
          <path d="M66 68l26 9v22c0 16-12 26-26 31-14-5-26-15-26-31V77z" fill={r("blue")} />
          <path d="M66 68l26 9v22c0 16-12 26-26 31z" fill="#fff" opacity=".18" />
          <path d="M52 102l9 9 17-19" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M112 84h46M112 96h36" stroke="#13155e" strokeOpacity=".3" strokeWidth="4.5" strokeLinecap="round" />
          <g fill="#13155e" opacity=".55">
            {[112, 124, 136, 148].map((x) => (
              <rect key={x} x={x} y={118} width={8} height={10} rx={2} />
            ))}
          </g>
        </g>
      )}
    </Frame>
  );
}

/* ---------- Documents (stack with a seal) ---------- */
export function Documents(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={64} />
          <g transform="rotate(-10 100 100)">
            <rect x={52} y={30} width={80} height={110} rx={7} fill={r("lav")} />
          </g>
          <g transform="rotate(6 100 100)">
            <rect x={58} y={28} width={80} height={110} rx={7} fill={r("violet")} opacity=".8" />
          </g>
          <Drop x={60} y={36} w={80} h={116} rx={7} r={r} />
          <rect x={60} y={36} width={80} height={116} rx={7} fill={r("paper")} />
          <path d="M74 58h52M74 70h52M74 82h52M74 94h34" stroke="#c3c6f7" strokeWidth="4" strokeLinecap="round" />
          <path d="M126 130l-6 28 11-6 11 6-6-28z" fill={r("blue")} />
          <circle cx={126} cy={122} r={16} fill={r("mint")} />
          <circle cx={126} cy={122} r={11} stroke="#fff" strokeOpacity=".8" strokeWidth="1.8" />
          <path d="M120 122l4 4 8-9" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </Frame>
  );
}

/* ---------- Approved stamp ---------- */
export function ApprovedStamp(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={66} />
          <rect x={30} y={146} width={140} height={20} rx={8} fill={r("navy")} />
          <rect x={30} y={146} width={140} height={20} rx={8} fill={r("sheen")} />
          <rect x={56} y={124} width={88} height={26} rx={8} fill={r("violet")} />
          <rect x={86} y={60} width={28} height={68} rx={13} fill={r("blue")} />
          <rect x={86} y={60} width={28} height={68} rx={13} fill={r("sheen")} />
          <circle cx={100} cy={44} r={20} fill={r("blue")} />
          <circle cx={100} cy={44} r={20} fill={r("sheen")} />
          <g transform="rotate(-10 150 150)">
            <rect x={116} y={90} width={70} height={30} rx={7} fill="#fff" opacity=".92" />
            <rect x={116} y={90} width={70} height={30} rx={7} stroke="#2fc57f" strokeWidth="3" />
            <rect x={121} y={95} width={60} height={20} rx={4} stroke="#2fc57f" strokeWidth="1.2" />
            <path d="M129 105l5 5 9-10" stroke="#2fc57f" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M150 102h24M150 109h18" stroke="#2fc57f" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      )}
    </Frame>
  );
}

/* ---------- Mentors: two people ---------- */
export function Mentors(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={76} />
          <path d="M26 172c0-30 18-48 38-48s38 18 38 48z" fill={r("violet")} />
          <circle cx={64} cy={98} r={22} fill="#f6d9c4" />
          <path d="M42 96c0-20 12-28 24-28s22 8 20 24c-6-8-14-12-24-12-8 0-14 4-20 16z" fill="#13155e" />
          <path d="M98 172c0-26 16-42 36-42s38 16 38 42z" fill={r("mint")} />
          <path d="M98 172c0-26 16-42 36-42l-6 42z" fill="#fff" opacity=".15" />
          <circle cx={134} cy={108} r={20} fill="#c98f6c" />
          <path d="M112 108c-2-22 12-30 24-28s22 12 18 28c-6-10-12-12-20-12-8 0-14 4-22 12z" fill="#2b2f9a" />
          <rect x={96} y={24} width={72} height={34} rx={14} fill="#fff" />
          <path d="M118 58l-4 12 14-12z" fill="#fff" />
          <circle cx={116} cy={41} r={4} fill="#6a5cff" />
          <circle cx={132} cy={41} r={4} fill="#6a5cff" opacity=".7" />
          <circle cx={148} cy={41} r={4} fill="#6a5cff" opacity=".4" />
        </g>
      )}
    </Frame>
  );
}

/* ---------- University ---------- */
export function University(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={78} />
          <path d="M100 30L28 70h144z" fill={r("violet")} />
          <path d="M100 30L28 70h72z" fill={r("sheen")} />
          <circle cx={100} cy={56} r={9} fill="#fff" />
          <rect x={30} y={70} width={140} height={10} rx={3} fill={r("paper")} />
          {[44, 68, 92, 116, 140].map((x) => (
            <g key={x}>
              <rect x={x} y={84} width={16} height={58} rx={3} fill={r("paper")} />
              <rect x={x + 10} y={84} width={6} height={58} fill={r("shade")} opacity=".5" />
            </g>
          ))}
          <rect x={30} y={142} width={140} height={8} rx={3} fill={r("lav")} />
          <rect x={20} y={150} width={160} height={10} rx={3} fill={r("lav")} />
          <rect x={10} y={160} width={180} height={10} rx={3} fill={r("paper")} />
          <path d="M100 30V16" stroke="#13155e" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M100 16l16 5-16 5z" fill={r("mint")} />
        </g>
      )}
    </Frame>
  );
}

/* ---------- Company building ---------- */
export function Company(p: IllProps) {
  const lit = new Set([1, 4, 6, 9, 10, 13, 16]);
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <Ground r={r} rx={70} />
          <rect x={110} y={70} width={52} height={100} rx={5} fill={r("lav")} />
          <rect x={44} y={26} width={72} height={144} rx={6} fill={r("navy")} />
          <rect x={44} y={26} width={72} height={144} rx={6} fill={r("sheen")} opacity=".5" />
          {Array.from({ length: 18 }, (_, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            return <rect key={i} x={54 + col * 20} y={38 + row * 20} width={12} height={12} rx={3} fill={lit.has(i) ? "#7ff0bd" : "#7a82ff"} opacity={lit.has(i) ? 1 : 0.5} />;
          })}
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={118 + (i % 2) * 20} y={82 + Math.floor(i / 2) * 20} width={12} height={12} rx={3} fill="#fff" opacity=".7" />
          ))}
          <rect x={72} y={150} width={16} height={20} rx={3} fill="#c3c6f7" />
          <circle cx={80} cy={16} r={4} fill="#3dd68c" />
        </g>
      )}
    </Frame>
  );
}

/* ---------- Plane + dashed route ---------- */
export function PlaneRoute(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <path d="M26 152C50 70 120 60 168 62" stroke="#6a5cff" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 9" opacity=".7" />
          <circle cx={26} cy={152} r={9} fill="#fff" stroke="#6a5cff" strokeWidth="4" />
          <circle cx={172} cy={62} r={10} fill={r("mint")} />
          <circle cx={172} cy={62} r={17} stroke="#3dd68c" strokeOpacity=".4" strokeWidth="2" />
          <g transform="translate(96 78) rotate(-22)">
            <ellipse cx={4} cy={40} rx={30} ry={5} fill="#13155e" opacity=".16" filter={r("soft")} />
            <path d="M-34 0c0-8 6-10 16-10h42c14 0 24 6 24 10s-10 10-24 10h-42c-10 0-16-2-16-10z" fill={r("paper")} />
            <path d="M-8 -2l-16-30h12l24 30z" fill={r("violet")} />
            <path d="M-8 4l-16 30h12l24-30z" fill={r("blue")} />
            <path d="M-34 0l-8-16h9l10 12z" fill={r("violet")} />
            <rect x={12} y={-4} width={18} height={5} rx={2.5} fill="#7a6dff" opacity=".7" />
          </g>
        </g>
      )}
    </Frame>
  );
}

/* ---------- Madrid skyline (square card) ---------- */
export function MadridSkyline(p: IllProps) {
  return (
    <Frame {...p}>
      {(r) => (
        <g>
          <circle cx={140} cy={64} r={46} fill="#c3c6f7" opacity=".4" />
          <circle cx={140} cy={64} r={30} fill="#fff" opacity=".75" />
          <path d="M16 150v-34h22v34zM60 150v-52h18v52zM110 150v-72h20v72z" fill={r("violet")} opacity=".7" />
          <path d="M76 150l10-80 8 4-10 76zM116 150l-10-80-8 4 10 76z" fill={r("blue")} />
          <path d="M138 150v-46h12v46zM154 150v-60l10 8v52z" fill={r("blue")} />
          <rect x={160} y={118} width={32} height={32} fill={r("lav")} />
          <path d="M166 118a10 10 0 0 1 20 0z" fill="#6a5cff" />
          <path d="M176 100v10" stroke="#6a5cff" strokeWidth="2.5" />
          <circle cx={176} cy={99} r={2.5} fill="#3dd68c" />
          <rect x={0} y={150} width={200} height={50} fill={r("navy")} />
          <path d="M10 170h180M10 182h180" stroke="#fff" strokeOpacity=".12" />
        </g>
      )}
    </Frame>
  );
}
