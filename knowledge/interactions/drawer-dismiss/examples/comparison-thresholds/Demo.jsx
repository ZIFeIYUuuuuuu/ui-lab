import React from 'react';
import ScrollDrawer from '../../implementation/Component.jsx';
export default function ThresholdComparison(){return <div><p>两边均关闭停靠点。缓慢下拖相同的 240px，比较距离关闭；快速甩动可能走独立速度分支，因此本对照必须慢放。</p><div className="comparison-grid"><section><h2>15% 距离关闭阈值</h2><ScrollDrawer snapEnabled={false} closeThreshold={.15}/></section><section><h2>65% 距离关闭阈值</h2><ScrollDrawer snapEnabled={false} closeThreshold={.65}/></section></div></div>}
