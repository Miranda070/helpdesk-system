import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, LoaderCircle } from 'lucide-react';
import { api } from '../api';
import { PageHeader } from '../components/PageHeader';
import { Segmented } from '../components/Segmented';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CATEGORY_LABEL, CATEGORY_ORDER, PRIORITY_LABEL, PRIORITY_ORDER, SLA_HOURS } from '../lib/constants';
import type { TicketCategory, TicketPriority } from '../types';

const TITLE_MAX = 120;
const DESCRIPTION_MIN = 20;

interface Errors {
  title?: string;
  description?: string;
}

function validate(title: string, description: string): Errors {
  const errors: Errors = {};
  if (title.trim().length < 5) errors.title = 'Resuma o problema em pelo menos 5 caracteres.';
  if (description.trim().length < DESCRIPTION_MIN) {
    errors.description = `Descreva com pelo menos ${DESCRIPTION_MIN} caracteres para agilizar o atendimento.`;
  }
  return errors;
}

export default function NewTicket() {
  useDocumentTitle('Novo chamado');
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TicketCategory>('software');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [touched, setTouched] = useState({ title: false, description: false });
  const [submitting, setSubmitting] = useState(false);

  const errors = validate(title, description);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched({ title: true, description: true });
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const ticket = await api.createTicket({ title: title.trim(), description: description.trim(), category, priority });
      toast.success('Chamado aberto');
      navigate(`/chamados/${ticket.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível abrir o chamado.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader title="Novo chamado" subtitle="Conte o que está acontecendo. Quanto mais detalhes, mais rápido a equipe resolve." />

      <form className="panel form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="title" className="field__label">Título</label>
          <input
            id="title"
            className={`input ${touched.title && errors.title ? 'is-invalid' : ''}`}
            maxLength={TITLE_MAX}
            placeholder="Ex.: Impressora do financeiro não imprime"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, title: true }))}
            aria-invalid={touched.title && Boolean(errors.title)}
            aria-describedby="title-help"
          />
          <div className="field__foot" id="title-help">
            <span className="field__error">{touched.title ? errors.title : ''}</span>
            <small className="muted">{title.length}/{TITLE_MAX}</small>
          </div>
        </div>

        <Segmented
          name="category"
          legend="Categoria"
          value={category}
          onChange={setCategory}
          options={CATEGORY_ORDER.map((value) => ({ value, label: CATEGORY_LABEL[value] }))}
        />

        <div>
          <Segmented
            name="priority"
            legend="Prioridade"
            value={priority}
            onChange={setPriority}
            options={PRIORITY_ORDER.map((value) => ({ value, label: PRIORITY_LABEL[value] }))}
          />
          <p className="sla-hint">
            <Clock size={15} /> Prazo de atendimento para prioridade {PRIORITY_LABEL[priority].toLowerCase()}: {SLA_HOURS[priority]} h
          </p>
        </div>

        <div className="field">
          <label htmlFor="description" className="field__label">Descrição</label>
          <textarea
            id="description"
            className={`textarea ${touched.description && errors.description ? 'is-invalid' : ''}`}
            rows={7}
            placeholder="O que aconteceu? Desde quando? O que você já tentou?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, description: true }))}
            aria-invalid={touched.description && Boolean(errors.description)}
          />
          <div className="field__foot">
            <span className="field__error">{touched.description ? errors.description : ''}</span>
          </div>
        </div>

        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={() => navigate(-1)}>Cancelar</button>
          <button className="btn btn--primary" disabled={submitting}>
            {submitting && <LoaderCircle size={18} className="spin" />}
            Abrir chamado
          </button>
        </div>
      </form>
    </>
  );
}
