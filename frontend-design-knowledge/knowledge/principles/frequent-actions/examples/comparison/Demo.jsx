import React from 'react';
import Good from '../recommended/Demo.jsx';
import Bad from '../avoid/Demo.jsx';
export default function Comparison(props){return <div className='comparison-grid'><section><h2>推荐实现</h2><Good {...props}/></section><section><h2>反面实现</h2><Bad {...props}/></section></div>}
