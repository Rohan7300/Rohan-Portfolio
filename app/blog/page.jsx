import Image from "next/image";
import CommunityBoard from "@/components/CommunityBoard";
import articles from "@/data/articles";

export default function Blog() {
  return (
    <main className="inner-page journal-page">
      <header className="page-heading journal-heading">
        <p className="section-kicker">Journal · infrastructure in practice</p>
        <h1>Notes from the<br /><em>ops side.</em></h1>
        <p className="page-intro">Short, practical writing about releases, Kubernetes, cloud infrastructure, and the habits that keep production steady.</p>
      </header>

      <section className="article-list" aria-label="DevOps articles">
        {articles.map((article, index) => (
          <article className="article-entry" key={article.id}>
            <div className="article-image">
              <Image src={article.image} alt={article.imageAlt} fill sizes="(max-width: 600px) calc(100vw - 2.5rem), (max-width: 800px) 12rem, 16rem" />
            </div>
            <div className="article-body">
              <div className="article-meta"><span>{article.category}</span><span>{article.date}</span></div>
              <h2>{article.title}</h2>
              <p>{article.summary}</p>
              <details className="article-details">
                <summary>Read field note <span aria-hidden="true">↗</span></summary>
                <div className="article-copy">
                  {article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </details>
            </div>
            <span className="article-index">0{index + 1}</span>
          </article>
        ))}
      </section>

      <CommunityBoard />
    </main>
  );
}