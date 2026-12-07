import {connectProjectPage} from '../sdk/project-page.js';
import appliedCSS from './workbench.css?inline';
connectProjectPage({project:'terms',appliedCSS,doc:'/workbench/terms/',readySelector:'#detail h2'});
