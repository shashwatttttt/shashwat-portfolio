import '../../components/shelf.css';
import Stationery from '../../components/Stationery';
import Shelf from '../../components/Shelf';

export const metadata = { title: 'Shelf · what I’m reading' };

export default function ShelfPage() {
  return (
    <>
      <Stationery />
      <Shelf />
    </>
  );
}
