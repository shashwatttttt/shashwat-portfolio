import '../../components/shelf.css';
import Stationery from '../../components/Stationery';
import Shelf from '../../components/Shelf';
import ShelfFooter from '../../components/ShelfFooter';

export const metadata = { title: 'Shelf · what I’m reading' };

export default function ShelfPage() {
  return (
    <>
      <Stationery />
      <Shelf />
      <ShelfFooter />
    </>
  );
}
