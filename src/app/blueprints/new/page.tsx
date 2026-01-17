import BlueprintForm from '@/components/blueprintform';
import shared from '@/styles/shared.module.css';

export default function NewBlueprintPage() {
  return (
    <div className={shared.container}>
      <BlueprintForm />
    </div>
  );
}
