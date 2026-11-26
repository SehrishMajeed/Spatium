import { SiteNav } from "@/components/SiteNav";
import { Workspace } from "@/components/Workspace";

export default function Home() {
  return <main className="product-workspace"><SiteNav current="Overview"/><Workspace/></main>;
}
