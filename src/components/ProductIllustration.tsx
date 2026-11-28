import React from 'react';
import { IllustrationKey } from '../types';

interface Props {
  illustrationKey: IllustrationKey;
  calmMode?: boolean;
  className?: string;
}

export const ProductIllustration: React.FC<Props> = ({
  illustrationKey,
  calmMode = false,
  className = 'w-full h-full',
}) => {
  const sage = calmMode ? '#6A706E' : '#2E6B5E';
  const sageLight = calmMode ? '#D8DCDA' : '#B7D4CC';
  const sageSoft = calmMode ? '#E9ECEB' : '#DFECE8';
  const slate = calmMode ? '#4A4E4C' : '#33443F';
  const mist = calmMode ? '#F0F2F1' : '#E7EDE9';
  const warmStone = calmMode ? '#C7CBC9' : '#9EB5AE';

  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="400" height="300" fill={mist} />
      <ellipse cx="200" cy="242" rx="118" ry="16" fill={sageSoft} />

      {illustrationKey === 'weighted_blanket' && (
        <g>
          <rect x="86" y="76" width="228" height="156" rx="16" fill={sageLight} stroke={slate} strokeWidth="2.5" />
          <path d="M86 115H314M86 154H314M86 193H314" stroke={slate} strokeWidth="1.5" strokeOpacity="0.45" />
          <path d="M143 76V232M200 76V232M257 76V232" stroke={slate} strokeWidth="1.5" strokeOpacity="0.45" />
          <rect x="108" y="62" width="184" height="32" rx="10" fill={sage} stroke={slate} strokeWidth="2" />
          <circle cx="171" cy="134" r="4" fill={slate} fillOpacity="0.25" />
          <circle cx="228" cy="173" r="4" fill={slate} fillOpacity="0.25" />
        </g>
      )}

      {illustrationKey === 'ear_defenders' && (
        <g>
          <path
            d="M114 166C114 102 152 68 200 68C248 68 286 102 286 166"
            stroke={slate}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M132 146C132 100 162 76 200 76C238 76 268 100 268 146"
            stroke={sageLight}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect x="92" y="144" width="44" height="82" rx="22" fill={sage} stroke={slate} strokeWidth="2.5" />
          <rect x="122" y="152" width="18" height="66" rx="9" fill={sageSoft} stroke={slate} strokeWidth="2" />
          <rect x="264" y="144" width="44" height="82" rx="22" fill={sage} stroke={slate} strokeWidth="2.5" />
          <rect x="260" y="152" width="18" height="66" rx="9" fill={sageSoft} stroke={slate} strokeWidth="2" />
        </g>
      )}

      {illustrationKey === 'chew_pendant' && (
        <g>
          <path
            d="M150 56C150 42 250 42 250 56C250 88 228 118 200 132C172 118 150 88 150 56Z"
            stroke={slate}
            strokeWidth="3"
            strokeDasharray="5 4"
          />
          <rect x="192" y="42" width="16" height="10" rx="4" fill={slate} />
          <path
            d="M200 128C228 128 242 156 238 188C234 216 218 234 200 234C182 234 166 216 162 188C158 156 172 128 200 128Z"
            fill={sage}
            stroke={slate}
            strokeWidth="2.5"
          />
          <circle cx="200" cy="148" r="7" fill={mist} stroke={slate} strokeWidth="2" />
          <path d="M180 176H220M182 192H218M186 208H214" stroke={sageLight} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {illustrationKey === 'balance_stones' && (
        <g>
          <path d="M84 222L106 168H176L198 222H84Z" fill={sageLight} stroke={slate} strokeWidth="2.5" />
          <path d="M186 222L204 146H272L290 222H186Z" fill={sage} stroke={slate} strokeWidth="2.5" />
          <path d="M142 222L158 184H224L240 222H142Z" fill={warmStone} stroke={slate} strokeWidth="2.5" />
          <ellipse cx="141" cy="168" rx="35" ry="6" fill={sageSoft} stroke={slate} strokeWidth="1.5" />
          <ellipse cx="238" cy="146" rx="34" ry="6" fill={sageLight} stroke={slate} strokeWidth="1.5" />
          <ellipse cx="191" cy="184" rx="33" ry="6" fill={sageSoft} stroke={slate} strokeWidth="1.5" />
        </g>
      )}

      {illustrationKey === 'liquid_timer' && (
        <g>
          <rect x="148" y="58" width="104" height="180" rx="16" fill="#FFFFFF" fillOpacity="0.85" stroke={slate} strokeWidth="3" />
          <rect x="144" y="52" width="112" height="18" rx="6" fill={sage} stroke={slate} strokeWidth="2" />
          <rect x="144" y="226" width="112" height="18" rx="6" fill={sage} stroke={slate} strokeWidth="2" />
          <path d="M158 108L226 126M242 146L172 166M158 186L228 204" stroke={slate} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="182" cy="96" r="8" fill={sage} />
          <circle cx="204" cy="140" r="6" fill={sageLight} stroke={slate} strokeWidth="1.5" />
          <circle cx="190" cy="176" r="7" fill={sage} />
          <circle cx="216" cy="214" r="9" fill={sage} />
        </g>
      )}

      {illustrationKey === 'compression_vest' && (
        <g>
          <path
            d="M146 68H174C178 86 222 86 226 68H254L276 112L254 128V228H146V128L124 112L146 68Z"
            fill={sage}
            stroke={slate}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <line x1="200" y1="84" x2="200" y2="228" stroke={sageLight} strokeWidth="2" strokeDasharray="4 4" />
          <rect x="146" y="152" width="108" height="22" rx="4" fill={sageLight} stroke={slate} strokeWidth="2" />
          <circle cx="168" cy="163" r="3" fill={slate} />
          <circle cx="232" cy="163" r="3" fill={slate} />
        </g>
      )}

      {illustrationKey === 'tactile_brushes' && (
        <g>
          <rect x="108" y="128" width="184" height="38" rx="12" fill={sage} stroke={slate} strokeWidth="2.5" />
          <rect x="118" y="166" width="164" height="28" rx="4" fill="#FFFFFF" stroke={slate} strokeWidth="2" />
          {Array.from({ length: 16 }).map((_, i) => (
            <line
              key={i}
              x1={126 + i * 10}
              y1="166"
              x2={126 + i * 10}
              y2="194"
              stroke={slate}
              strokeWidth="1.5"
              strokeOpacity="0.55"
            />
          ))}
          <rect x="142" y="96" width="116" height="32" rx="10" fill={sageLight} stroke={slate} strokeWidth="2" />
        </g>
      )}

      {illustrationKey === 'fidget_cube' && (
        <g>
          <path d="M200 72L272 112V194L200 234L128 194V112L200 72Z" fill={sageLight} stroke={slate} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M200 72V152M200 152L272 112M200 152L128 112" stroke={slate} strokeWidth="2" />
          <path d="M200 152V234" stroke={slate} strokeWidth="2" />
          <circle cx="164" cy="164" r="14" fill={sage} stroke={slate} strokeWidth="2" />
          <circle cx="236" cy="150" r="6" fill={slate} />
          <circle cx="236" cy="176" r="6" fill={slate} />
          <rect x="184" y="100" width="32" height="16" rx="8" fill={sage} stroke={slate} strokeWidth="2" />
        </g>
      )}

      {illustrationKey === 'visual_schedule' && (
        <g>
          <rect x="96" y="64" width="208" height="170" rx="12" fill="#FFFFFF" stroke={slate} strokeWidth="2.5" />
          <rect x="114" y="82" width="172" height="24" rx="6" fill={sage} />
          <rect x="114" y="120" width="48" height="44" rx="6" fill={sageSoft} stroke={slate} strokeWidth="1.8" />
          <rect x="176" y="120" width="48" height="44" rx="6" fill={sageLight} stroke={slate} strokeWidth="1.8" />
          <rect x="238" y="120" width="48" height="44" rx="6" fill={sageSoft} stroke={slate} strokeWidth="1.8" />
          <rect x="114" y="176" width="48" height="44" rx="6" fill={sageLight} stroke={slate} strokeWidth="1.8" />
          <rect x="176" y="176" width="48" height="44" rx="6" fill={sageSoft} stroke={slate} strokeWidth="1.8" />
          <rect x="238" y="176" width="48" height="44" rx="6" fill={sageLight} stroke={slate} strokeWidth="1.8" />
        </g>
      )}

      {illustrationKey === 'sensory_box' && (
        <g>
          <path d="M108 118L200 84L292 118V204L200 238L108 204V118Z" fill={sageLight} stroke={slate} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M108 118L200 152L292 118" stroke={slate} strokeWidth="2.5" />
          <line x1="200" y1="152" x2="200" y2="238" stroke={slate} strokeWidth="2.5" />
          <circle cx="170" cy="112" r="14" fill={sage} stroke={slate} strokeWidth="2" />
          <rect x="206" y="96" width="34" height="24" rx="6" fill={warmStone} stroke={slate} strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};
