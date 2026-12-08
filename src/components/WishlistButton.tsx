import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist';

interface WishlistButtonProps {
  productId: string;
  productName: string;
  className?: string;
}

export function WishlistButton({ productId, productName, className = '' }: WishlistButtonProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const active = isWishlisted(productId);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.86 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      aria-label={
        active
          ? `Remove ${productName} from wishlist`
          : `Add ${productName} to wishlist`
      }
      aria-pressed={active}
      className={`flex h-9 w-9 items-center justify-center border transition-colors ${
        active
          ? 'border-[#D9B26F] bg-[#D9B26F] text-[#0B1312]'
          : 'border-white/20 bg-[#0B1312]/75 text-[#F5EFE4] hover:border-[#D9B26F] hover:text-[#D9B26F]'
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${active ? 'fill-current' : ''}`} />
    </motion.button>
  );
}
