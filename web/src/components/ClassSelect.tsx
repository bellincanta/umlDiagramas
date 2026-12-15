import type { UmlClassDto } from "../api/types";

interface ClassSelectProps {
  id: string;
  value: string;
  onChange: (classId: string) => void;
  classes: UmlClassDto[];
  describedBy?: string;
}

export function ClassSelect({ id, value, onChange, classes, describedBy }: ClassSelectProps) {
  return (
    <select id={id} value={value} onChange={(event) => onChange(event.target.value)} aria-describedby={describedBy} required>
      <option value="">Selecione uma classe...</option>
      {classes.map((umlClass) => (
        <option key={umlClass.id} value={umlClass.id}>
          {umlClass.name}
        </option>
      ))}
    </select>
  );
}
