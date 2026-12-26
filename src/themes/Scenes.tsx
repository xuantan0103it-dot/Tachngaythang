import React from 'react';
import { Beach, Boat, Butterfly, Cabin, HILLS, Land, LightString, Mooncake, Moon, Palm, Pine, Sleigh, Snowman, StarLantern, Sun, Swallow, Tree, Tulips, XmasTree } from './seasonArt';
import { Branch } from './tetArt';

const [far, mid, near] = HILLS;
const Wish: React.FC<{ children: string }> = ({ children }) => <p className="th-wish"><strong>{children}</strong></p>;

export const Spring = () => (
  <>
    <Land layers={[['#b9dfa0', far], ['#8cc870', mid], ['#5fae54', near]]} />
    <Tree className="sc sc-l0" dark="#e0668f" mid="#ff8fb1" light="#ffd3e0" />
    <Butterfly className="sc sc-bfly" />
    <Swallow className="sc sc-bird1" /><Swallow className="sc sc-bird2" />
    <Wish>Chào xuân</Wish>
    <Tulips className="sc sc-r1 sc-h60" />
    <Branch kind="dao" className="sc sc-corner" />
  </>
);
export const Summer = () => (
  <>
    <Land layers={[['#1583b8', 'M0 62H1200V108H0Z'], ['#35a9cf', 'M0 74C100 70 200 78 300 74S500 70 600 74 800 78 900 74 1100 70 1200 74V108H0Z'], ['#f7dc9a', 'M0 92C260 80 420 98 640 95S1000 82 1200 90V108H0Z']]} />
    <Sun className="sc sc-sun" />
    <Boat className="sc sc-boat" />
    <Palm className="sc sc-l0" />
    <Wish>Chào hè</Wish>
    <Beach className="sc sc-r1 sc-h94" />
    <Branch kind="phuong" className="sc sc-corner" />
  </>
);
export const Autumn = () => (
  <>
    <Moon className="sc sc-moon" />
    <Land layers={[['#d98436', far], ['#b8601f', mid], ['#8c4315', near]]} />
    <Tree className="sc sc-l0" dark="#a83a10" mid="#d9601a" light="#f6a83a" trunk="#43230f" />
    <Tree className="sc sc-l1 sc-h80" dark="#b87410" mid="#e8a21f" light="#ffd467" trunk="#43230f" />
    <Wish>Chào thu</Wish>
    <Mooncake className="sc sc-r1 sc-h74" />
    <StarLantern className="sc sc-star" />
  </>
);
export const Winter = () => (
  <>
    <Moon className="sc sc-moon" color="#e8f4ff" />
    <Land layers={[['#6d9cc0', far], ['#a9cbe2', mid], ['#f4fafe', near]]} />
    <Pine className="sc sc-l0" /><Pine className="sc sc-l1 sc-h80" />
    <Snowman className="sc sc-l2 sc-h94" />
    <Wish>Chào đông</Wish>
    <Cabin className="sc sc-r1 sc-h94" />
    <Pine className="sc sc-r0 sc-h94" />
  </>
);
export const Christmas = () => (
  <>
    <Land layers={[['#1d6a49', far], ['#cfe6ee', mid], ['#f7fcff', near]]} />
    <LightString className="sc-lights" />
    <Sleigh className="sc sc-sleigh" />
    <Wish>Giáng sinh an lành</Wish>
    <XmasTree className="sc sc-r1" />
  </>
);
