// Browser entry point: a three-pane "workspace" (file tree, fake terminal,
// Markdown reader) over the bundled sample documents. Fully client-side;
// it does not call the backend API. Panes sit side by side on wide screens,
// and on narrow screens the tab bar shows one at a time.
//
// State model: `active` (the open document id) is mirrored into the URL as
// `?doc=<slug>`, so documents are linkable and Back/Forward work.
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
// The sidebar tree: one folder containing every document, labelled with its file name.
const nodes:FileTreeNode[]=[{name:"example-project",type:"folder",children:documents.map(d=>({name:d.path.split("/").at(-1)!,type:"file",documentId:d.id}))}];
// Read the open document from the URL, falling back to the README for a missing or unknown slug.
function initial(){const slug=new URLSearchParams(location.search).get("doc");return documents.find(d=>d.slug===slug)?.id||"readme";}
function App(){
 const [active,setActive]=useState(initial);
 const [tab,setTab]=useState("reader");
 const [input,setInput]=useState("");
 const [outputs,setOutputs]=useState<TerminalOutput[]>([{type:"line",text:"Example project ready."}]);
 // `active` always comes from `initial` or `open`, both of which only yield real ids, so the lookup can't miss.
 const page=documents.find(d=>d.id===active)!;
 // Back/Forward: re-read the document from the URL.
 useEffect(()=>{const onPop=()=>setActive(initial());addEventListener("popstate",onPop);return()=>removeEventListener("popstate",onPop);},[]);
 useEffect(()=>{document.title=page.title+" | Portfolio Workspace";},[page]);
 // Open a document by id *or* slug (the terminal and links use slugs), push a
 // history entry, and switch to the reader. With a `#hash`, scroll to that
 // heading after the next paint, once the new document has rendered.
 function open(id:string,hash=""){const d=documents.find(x=>x.id===id||x.slug===id);if(!d)return;history.pushState(null,"","/?doc="+encodeURIComponent(d.slug)+hash);setActive(d.id);setTab("reader");if(hash)requestAnimationFrame(()=>document.getElementById(safeDecode(hash.slice(1)))?.scrollIntoView());}
 // The terminal's command dispatcher. Commands are matched against a fixed set;
 // input is never evaluated or executed. `demo` prints canned output only.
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
  // Append the echoed command and its result, keeping the last 100 entries so the log can't grow unbounded.
  setOutputs(old=>[...old,{type:"command" as const,text:command},result].slice(-100));
 }
 // Each pane gets `active` from the mobile tab state; CSS uses it only on narrow screens.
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
