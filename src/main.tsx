import React,{useEffect,useState} from "react";
import {createRoot} from "react-dom/client";
import {FileTree} from "../components/bootwitch/FileTree";
import {TerminalPanel} from "../components/bootwitch/TerminalPanel";
import {SpellbookReader} from "../components/bootwitch/SpellbookReader";
import type {TerminalOutput} from "../components/bootwitch/types";
import {documents,searchPages} from "../services/documents";
import type {FileTreeNode} from "../data/project-manifest";
import {safeDecode} from "../lib/document-routing";
import "./style.css";
const nodes:FileTreeNode[]=[{name:"example-project",type:"folder",children:documents.map(d=>({name:d.path.split("/").at(-1)!,type:"file",documentId:d.id}))}];
function initial(){const slug=new URLSearchParams(location.search).get("doc");return documents.find(d=>d.slug===slug)?.id||"readme";}
function App(){
 const [active,setActive]=useState(initial);
 const [tab,setTab]=useState("reader");
 const [input,setInput]=useState("");
 const [outputs,setOutputs]=useState<TerminalOutput[]>([{type:"line",text:"Example project ready."}]);
 const page=documents.find(d=>d.id===active)!;
 useEffect(()=>{const onPop=()=>setActive(initial());addEventListener("popstate",onPop);return()=>removeEventListener("popstate",onPop);},[]);
 useEffect(()=>{document.title=page.title+" | Portfolio Workspace";},[page]);
 function open(id:string,hash=""){const d=documents.find(x=>x.id===id||x.slug===id);if(!d)return;history.pushState(null,"","/?doc="+encodeURIComponent(d.slug)+hash);setActive(d.id);setTab("reader");if(hash)requestAnimationFrame(()=>document.getElementById(safeDecode(hash.slice(1)))?.scrollIntoView());}
 function run(raw:string){
  const command=raw.trim();if(!command)return;
  let result:TerminalOutput;
  if(command==="clear"){setOutputs([]);return;}
  if(command==="demo")result={type:"bootwitch",command:"demo",lines:["Checking example environment...","Environment ready","demo-lab/","  README.md","  scripts/hello.sh","Project ready","Simulated output; no files created."]};
  else if(command==="help")result={type:"line",text:"projects | about | open <document> | search <words> | demo | clear"};
  else if(command==="about"){open("about");result={type:"line",text:"Opened the sample introduction."};}
  else if(command.startsWith("open ")){const d=documents.find(x=>x.slug===command.slice(5));if(d)open(d.id);result={type:"line",text:d?"Opened "+d.title:"Document not found."};}
  else if(command==="projects")result={type:"list",title:"Documents",items:documents};
  else if(command.startsWith("search "))result={type:"list",title:"Search results",items:searchPages(command.slice(7))};
  else result={type:"line",text:"Unknown command. Try help."};
  setOutputs(old=>[...old,{type:"command" as const,text:command},result].slice(-100));
 }
 return <main><header><div><h1>Portfolio Workspace</h1><p>Example Project</p></div><span className="status">Local demo</span></header>
 <nav className="mobile-tabs" aria-label="Workspace panes">{["files","terminal","reader"].map(name=><button key={name} aria-pressed={tab===name} onClick={()=>setTab(name)}>{name}</button>)}</nav>
 <div className="workspace">
 <section className={"pane "+(tab==="files"?"active":"")}><FileTree nodes={nodes} activeDocumentId={active} onSelectDocument={open}/></section>
 <section className={"pane terminal-pane "+(tab==="terminal"?"active":"")}><TerminalPanel outputs={outputs} pages={documents} busy={false} runCommand={run} openPage={open}/><form onSubmit={e=>{e.preventDefault();run(input);setInput("");}}><label htmlFor="command">$</label><input id="command" aria-label="Terminal command" value={input} onChange={e=>setInput(e.target.value)} autoComplete="off" spellCheck={false}/><button type="submit" aria-label="Run command">Enter</button></form></section>
 <section className={"pane "+(tab==="reader"?"active":"")}><SpellbookReader page={page} onSelectDocument={open}/></section>
 </div></main>;
}
// Last-resort catch for render errors, so a bad document or URL shows a message
// and a way back instead of unmounting the whole workspace to a blank page.
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {failed: boolean}> {
 state = {failed: false};
 static getDerivedStateFromError() { return {failed: true}; }
 render() {
  if (!this.state.failed) return this.props.children;
  return <main role="alert"><h1>Something went wrong</h1><p>This document could not be displayed. <a href="/">Return to the workspace</a>.</p></main>;
 }
}
createRoot(document.getElementById("root")!).render(<React.StrictMode><ErrorBoundary><App/></ErrorBoundary></React.StrictMode>);
