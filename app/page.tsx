import { SiteNav } from "@/components/SiteNav";
import { DesignDesk } from "@/components/prototype/DesignDesk";

export default function Home() {
  return <main><SiteNav current="Overview"/><DesignDesk/></main>;
}
