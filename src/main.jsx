import {Component} from 'react'
import {createRoot} from 'react-dom/client'
import App from './App'
import {t} from './i18n'
import './styles/index.css'
class Boundary extends Component{
  state={err:false}
  static getDerivedStateFromError(){return {err:true}}
  render(){return this.state.err
    ?<div className="mx-auto max-w-md p-6 text-center"><h1 className="mb-2 text-2xl font-bold">{t('crashTitle')}</h1><p className="mb-4">{t('crashMsg')}</p><button className="bp" onClick={()=>location.reload()}>{t('reload')}</button></div>
    :this.props.children}
}
createRoot(document.getElementById('root')).render(<Boundary><App/></Boundary>)
