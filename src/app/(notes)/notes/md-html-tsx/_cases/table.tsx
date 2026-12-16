import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const rows = [
  ["apples", "3", "1.50"],
  ["a much longer item name", "12", "18.00"],
];

export default function Prices() {
  return (
    <Table columns={3}>
      <TableHeader>
        <TableRow>
          <TableHead>Item</TableHead>
          <TableHead align="center">Count</TableHead>
          <TableHead align="right">Price</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(([item, count, price]) => (
          <TableRow key={item}>
            <TableCell>{item}</TableCell>
            <TableCell align="center">{count}</TableCell>
            <TableCell align="right">{price}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
