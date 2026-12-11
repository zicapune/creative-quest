-- v4.2: visuals for the questions that had none
update questions set asset = v.a from (values
  ('K05','svg:logo'),('K06','svg:gamedesign'),('K07','svg:cgi'),('K09','svg:tap'),('K10','svg:paints'),
  ('I01','svg:ux'),('I05','svg:motion'),('P03','svg:hdri'),('P05','svg:breakdown')) as v(id, a)
where questions.id = v.id and coalesce(questions.asset,'') = '';

-- v4.2: answers stay changeable until the attempt is finished (answers are revealed only at the end)
create or replace function public.record_answer(p_attempt text, p_qid text, p_choice int, p_correct int)
returns jsonb language plpgsql set search_path = '' as $$
declare r public.attempts;
begin
  update public.attempts
     set answers = answers || jsonb_build_object(p_qid, p_choice),
         results = results || jsonb_build_object(p_qid, p_correct)
   where id = p_attempt
     and status = 'Started'
     and p_qid = any(question_ids);

  select * into r from public.attempts where id = p_attempt;
  if not found or not (r.answers ? p_qid) then return null; end if;

  return jsonb_build_object(
    'choice',   (r.answers ->> p_qid)::int,
    'correct',  (r.results ->> p_qid)::int,
    'answered', (select count(*) from jsonb_object_keys(r.answers)),
    'total',    r.total,
    'finished', r.status <> 'Started');
end $$;
revoke execute on function public.record_answer(text, text, int, int) from anon, authenticated, public;
