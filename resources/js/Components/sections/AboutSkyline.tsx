import { LIGHTS } from '../circuit/colosseum';
import { TOWER_HEIGHT, TOWER_WIDTH } from '../../data/towerLights';
import { GatewayLights } from './GatewayLights';
import { TowerLights } from './TowerLights';

// The Colosseum's own arches (not the blueprint's), in order from left to right.
export const COLOSSEUM_ARCHES = LIGHTS.filter((light) => !light.ghost).sort((a, b) => a.x - b.x);

// The drawing's bounds within etching.webp (1376 x 768), so it stands on the ground line.
const COLOSSEUM_CROP = { x: 185, y: 52, width: 991, height: 642 };

type AboutSkylineProps = {
    // Colosseum arches lit, from the left.
    colosseum: number;
    // Eiffel Tower bands lit, from the feet up (0 to 8).
    eiffel: number;
    // Gateway groups lit (0 to 4), and whether its arch has opened.
    gateway: number;
    gatewayOpen: boolean;
};

// The three monuments from across the site, side by side on one ground line:
// the Colosseum (home), the Eiffel Tower ("What should we build?") and the
// Gateway of India (contact), each with its own lights.
export function AboutSkyline({ colosseum, eiffel, gateway, gatewayOpen }: AboutSkylineProps) {
    const { x, y, width, height } = COLOSSEUM_CROP;

    return (
        <div className="skyline" aria-hidden="true">
            <div className="skyline__item skyline__item--colosseum">
                <svg viewBox={`${x} ${y} ${width} ${height}`}>
                    <defs>
                        <radialGradient id="skyline-arch" cx="50%" cy="60%" r="70%">
                            <stop offset="0%" stopColor="#1356c9" />
                            <stop offset="100%" stopColor="#06328c" />
                        </radialGradient>
                        <filter id="skyline-bloom" x="-150%" y="-100%" width="400%" height="300%">
                            <feGaussianBlur stdDeviation="9" />
                        </filter>
                    </defs>
                    <image href="/images/etching.webp" width="1376" height="768" />
                    {COLOSSEUM_ARCHES.map((light, i) => (
                        <g key={light.d} className={`skyline__arch${i < colosseum ? ' is-on' : ''}`}>
                            <path d={light.d} className="skyline__bloom" filter="url(#skyline-bloom)" />
                            <path d={light.d} fill="url(#skyline-arch)" />
                        </g>
                    ))}
                </svg>
            </div>

            <div className="skyline__item skyline__item--eiffel">
                <img src="/images/eiffel.webp" alt="" width={TOWER_WIDTH} height={TOWER_HEIGHT} />
                <TowerLights lit={eiffel} />
            </div>

            <div className="skyline__item skyline__item--gateway">
                <GatewayLights lit={gateway} open={gatewayOpen} />
            </div>
        </div>
    );
}
