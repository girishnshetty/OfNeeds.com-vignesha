<script lang="ts">
 import { resolve } from '$app/paths';
	import Seo from '$lib/components/Seo.svelte';
	import PageIntro from '$lib/components/PageIntro.svelte';
	import { pageFor } from '$lib/data/catalog';
 import {site} from '$lib/data/site';
 import {canonical} from '$lib/seo';
 import {productFor} from '$lib/data/products';
	let { data } = $props();
</script>

<Seo
	title={data.article.title + ' | OfNeeds Insights'}
	description={data.article.description}
	extra={[{'@type':data.article.type||'Article','@id':canonical('/insights/'+data.article.slug)+'#article',headline:data.article.title,description:data.article.description,datePublished:data.article.publishedAt,dateModified:data.article.updatedAt||data.article.publishedAt,author:{'@type':'Organization',name:data.article.author||'OfNeeds',url:canonical('/about')},publisher:{'@id':site.origin+'/#organization'},image:site.origin+(data.article.image?.src||site.socialImage),mainEntityOfPage:canonical('/insights/'+data.article.slug)}]}
 image={data.article.image}
 crumb={data.article.title}
 trail={[{name:'Home',path:'/'},{name:'Insights',path:'/insights'},{name:data.article.title,path:'/insights/'+data.article.slug}]}
/><PageIntro
	title={data.article.title}
	description={data.article.description}
	eyebrow="OfNeeds Insights"
 image={data.article.image?.src}
 imageAlt={data.article.image?.alt}
 photo={data.article.image}
/>
<article class="section">
	<div class="container prose article-prose">
		<nav class="breadcrumbs" aria-label="Article breadcrumb"><a href={resolve('/')}>Home</a><span aria-hidden="true">/</span><a href={resolve('/insights')}>Insights</a></nav>
		<p class="fineprint">By {data.article.author||'OfNeeds'} · Published <time datetime={data.article.publishedAt}>{data.article.publishedAt}</time>{#if data.article.updatedAt&&data.article.updatedAt!==data.article.publishedAt} · Updated <time datetime={data.article.updatedAt}>{data.article.updatedAt}</time>{/if}</p>
		{#each data.article.sections as section (section.heading)}<section>
				<h2>{section.heading}</h2>
				{#each section.paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
			</section>{/each}
		{#if data.article.comparison}<div class="article-table"><table><caption>{data.article.comparison.caption}</caption><thead><tr>{#each data.article.comparison.columns as column (column)}<th scope="col">{column}</th>{/each}</tr></thead><tbody>{#each data.article.comparison.rows as row (row[0])}<tr>{#each row as cell,index (index)}{#if index===0}<th scope="row">{cell}</th>{:else}<td>{cell}</td>{/if}{/each}</tr>{/each}</tbody></table></div>{/if}
		<h2>Related Gifting Solutions</h2>
		<ul>
			{#each data.article.related as slug (slug)}{@const related = pageFor(slug)}{#if related}<li>
						<a href={resolve(('/' + slug) as `/${string}`)}>{related.h1}</a>
					</li>{/if}{/each}
		</ul>
		{#if data.article.relatedProducts?.length}<h2>Related products</h2><ul>{#each data.article.relatedProducts as id (id)}{@const product = productFor(id)}{#if product}<li><a href={resolve(product.href as `/${string}`)}>{product.name}</a></li>{/if}{/each}</ul>{/if}
		<a class="button" href={resolve("/contact#quote")}>Discuss Your Requirement</a>
	</div>
</article>
<style>.article-table{overflow-x:auto;margin:30px 0}.article-table table{width:100%;border-collapse:collapse;font-size:14px}.article-table caption{text-align:left;font-weight:700;margin-bottom:14px}.article-table th,.article-table td{text-align:left;vertical-align:top;border:1px solid var(--line);padding:14px;min-width:120px}.article-table th{background:var(--offwhite)}@media(max-width:600px){.article-table table{font-size:12px}.article-table th,.article-table td{padding:10px;min-width:90px}}</style>
