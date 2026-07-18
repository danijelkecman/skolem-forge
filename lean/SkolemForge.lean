theorem skolem_witness_implies_exists
    {α β : Type} (φ : α → Prop) (ψ : α → β → Prop) (f : α → β)
    (h : ∀ x, φ x → ψ x (f x)) :
    ∀ x, φ x → ∃ y, ψ x y := by
  intro x hx
  exact ⟨f x, h x hx⟩

example : ∀ x : Int, x ≥ 0 → ∃ y : Int, y = x + 1 := by
  apply skolem_witness_implies_exists (fun x : Int => x ≥ 0) (fun x y => y = x + 1) (fun x => x + 1)
  intro x _
  rfl
