import { List, ListItem } from "@/components/typography";

export default function Lists() {
  return (
    <>
      <List>
        <ListItem>
          Fruit
          <List>
            <ListItem>Apples</ListItem>
            <ListItem>Pears</ListItem>
          </List>
        </ListItem>
        <ListItem>Bread</ListItem>
      </List>
      <List ordered start={3}>
        <ListItem>Third</ListItem>
        <ListItem>Fourth</ListItem>
      </List>
    </>
  );
}
