import { ShoppingBag, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 24
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.2, 0.8, 0.2, 1]
    }
  }
};

export default function ProductCard({ product, onAdd }) {
  const [liked, setLiked] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <motion.article
      className="product-card"
      variants={cardVariants}
      layout
      whileHover={{ y: -7, rotateX: 2, rotateY: -1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      style={{ transformPerspective: 1000 }}
    >
      <div className="product-art">
        {product.image && !imageFailed ? (
          <>
            {!imageLoaded && (
              <span className="image-skeleton" aria-hidden="true" />
            )}
            <motion.img
              className={`product-image${imageLoaded ? ' loaded' : ''}`}
              src={product.image}
              alt={product.name}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageFailed(true)}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: imageLoaded ? 1 : 0, scale: 1 }}
              transition={{ duration: 0.4 }}
            />
          </>
        ) : (
          <span className="product-emoji">{product.emoji}</span>
        )}
        <button
          className={liked ? 'heart liked' : 'heart'}
          onClick={() => setLiked(!liked)}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={liked}
          type="button"
        >
          <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="product-info">
        <span className="pill">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-bottom">
          <strong>₹{product.price}</strong>
          <motion.button
            className="add-btn"
            onClick={() => onAdd(product)}
            whileTap={{ scale: 0.94 }}
            aria-label={`Add ${product.name} to cart`}
            type="button"
          >
            <ShoppingBag size={16} /> Add
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}