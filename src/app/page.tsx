import { siteName } from "@/lib/site";
import { publicHome } from "@/lib/public-home";

export default function HomePage() {
  const editorial = publicHome();
  return (
    <main className="landing" aria-labelledby="site-title" data-editorial-revision={editorial.approvalId} data-content-sha256={editorial.contentHash}>
      <div className="landing__content">
        <h1 id="site-title">{siteName}</h1>
        <p>{editorial.content}</p>
      </div>
    </main>
  );
}
