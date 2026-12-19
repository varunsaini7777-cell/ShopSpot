import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiPackage, FiTruck, FiShield } from 'react-icons/fi';
import { useLatestProductsQuery } from '../redux/api/product.api';
import ProductCard from '../components/ProductCard';
import type { Product } from '../types/api-types';

const headlines: Record<string, string> = {
  demo_prod_4: 'Made to move',
  demo_prod_1: 'Time in style',
  demo_prod_2: 'Keep it simple',
  demo_prod_3: 'Carry less',
};

function Spotlight({items}: {items: Product[]}) {
  const [position, setPosition] = useState(0);
  const index = position % items.length;
  const product = items[index];
  const url = '/product/' + product._id;
  const change = (by: number) => setPosition((index + by + items.length) % items.length);
  return <section className="hero" aria-label="Product spotlight" data-id={product._id}>
    <svg className="tracks" viewBox="0 0 1200 470" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 9 }, (_,i) =>
        <ellipse key={i} cx="866" cy="241" rx={435+i*24} ry={149+i*16} transform="rotate(-26 866 241)"/>)}
    </svg>
    <div className="heroText" aria-live="polite" key={product._id}>
      <p className="eyebrow"><i/> {product.category} collection</p>
      <h1>{headlines[product._id] || product.name}<em>.</em></h1>
      <Link className="action" to={url}>Shop now <FiArrowUpRight/></Link>
    </div>
    <Link className="heroPhoto" to={url} aria-label={product.name}>
      <img key={product.photo} src={product.photo} alt={product.name}/>
    </Link>
    {items.length > 1 && <>
      <div className="progression"><strong>0{index + 1}</strong>
        <div>{items.map((p,i) => <button key={p._id} onClick={() => setPosition(i)}
          aria-label={'Show ' + p.name} aria-pressed={i === index}/>)}</div>0{items.length}
      </div>
      <div className="arrows">
        <button aria-label="Previous product" onClick={() => change(-1)}><FiArrowLeft/></button>
        <button aria-label="Next product" onClick={() => change(1)}><FiArrowRight/></button>
      </div>
    </>}
  </section>;
}

export default function HomePage() {
  const { data, isLoading, isError, refetch } = useLatestProductsQuery('');
  const [filter, setFilter] = useState('');
  const products = data?.products || [];
  if (isLoading) return <div className="hero animate-pulse" aria-label="Loading products"/>;
  if (isError || !products.length) return <div className="empty">{isError ? 'Could not load products.' : 'No products yet.'}
    <button onClick={refetch}>Try again</button></div>;
  const slides = products.filter(p => p.featured || p._id.startsWith('demo_prod_')).sort((a,b) => Number(b._id === 'demo_prod_4') - Number(a._id === 'demo_prod_4'));
  const categories = [...new Set(products.map(p => p.category))];
  const active = categories.includes(filter) ? filter : '';
  return <>
    <Spotlight items={slides.length ? slides : products}/>
    <section className="arrivals">
      <div className="shelfHead">
        <h2>New arrivals</h2>
        <div className="chips">{['', ...categories].map(c =>
          <button key={c} aria-pressed={c === active} onClick={() => setFilter(c)}>{c || 'All'}</button>)}</div>
        <Link to="/products">View all <FiArrowUpRight/></Link>
      </div>
      <div className="shelf">
        {products.filter(p => !active || p.category === active).map(product => <ProductCard product={product} key={product._id}/>)}
      </div>
    </section>
    <section className="benefits">
      <div><FiTruck/>₹50 flat-rate delivery</div>
      <div><FiShield/>Password-protected accounts</div>
      <Link to="/my-orders"><FiPackage/>Track your orders <FiArrowUpRight/></Link>
    </section>
  </>;
}
