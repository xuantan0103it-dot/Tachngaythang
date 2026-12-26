import React from 'react';
import { Branch, Cakes, Lantern, Lion } from './tetArt';

export const Tet = () => (
  <>
    <Branch kind="mai" className="sc sc-branch" />
    <Lantern className="sc sc-lantern sc-lantern-1" />
    <Lion className="sc sc-lion" />
    <p className="th-wish"><strong>Chúc mừng năm mới</strong><span>Xuân Đinh Mùi 2027</span></p>
    <Cakes className="sc sc-r1 sc-h94" />
    <Lantern className="sc sc-lantern sc-lantern-2" />
    <Branch kind="dao" className="sc sc-corner" />
  </>
);
