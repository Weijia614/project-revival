export function FlowDiagram() {
  return (
    <>
      <div className="flow-diagram">
        <svg viewBox="0 0 1080 340" role="img" aria-labelledby="flow-title flow-desc">
          <title id="flow-title">How the pieces fit</title>
          <desc id="flow-desc">
            The vendor’s agent sends events to a simulated outside observer, then a sealed record,
            then the checker. The signed promise and an outside copy also feed into the checker. A
            path to an unapproved host skips the observer and is not seen.
          </desc>
          <defs>
            <marker
              id="flow-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
            </marker>
          </defs>
          <g fill="none" stroke="currentColor" strokeWidth="1.7" markerEnd="url(#flow-arrow)">
            <path d="M200 173H275" />
            <path d="M495 173H560" />
            <path d="M765 173H855" />
            <path d="M945 80V138" />
            <path d="M385 138V104H810V155H855" strokeDasharray="5 5" />
            <path d="M120 208V279H395" className="diagram-danger" strokeDasharray="5 5" />
          </g>
          <rect x="20" y="138" width="180" height="70" rx="6" className="diagram-box" />
          <rect x="275" y="138" width="220" height="70" rx="6" className="diagram-box" />
          <rect x="560" y="138" width="205" height="70" rx="6" className="diagram-box" />
          <rect x="855" y="138" width="190" height="70" rx="6" className="diagram-box" />
          <rect x="835" y="15" width="225" height="65" rx="6" className="diagram-box" />
          <rect x="395" y="248" width="230" height="65" rx="6" className="diagram-bad" />
          <g textAnchor="middle" fontSize="17">
            <text x="110" y="179">
              Vendor’s agent
            </text>
            <text x="385" y="166">
              Outside observer
            </text>
            <text x="385" y="190" fontSize="14">
              (simulated)
            </text>
            <text x="662" y="166">
              Sealed record
            </text>
            <text x="662" y="190" fontSize="14">
              (log)
            </text>
            <text x="950" y="179">
              Checker
            </text>
            <text x="947" y="41">
              Signed promise
            </text>
            <text x="947" y="62" fontSize="14">
              (claim)
            </text>
            <text x="510" y="286" className="diagram-danger">
              Unapproved host
            </text>
            <text x="580" y="90" fontSize="13">
              Outside copy of the log’s length and last entry
            </text>
            <text x="240" y="303" fontSize="13" className="diagram-danger">
              Not seen by the observer
            </text>
          </g>
        </svg>
      </div>
      <ol className="flow-list">
        <li>The vendor’s agent sends data. The outside observer records the events it can see.</li>
        <li>
          The observer writes a numbered, sealed record. It is a simulated witness, not a real
          network proxy.
        </li>
        <li>
          The checker compares that record with the signed promise and the outside copy of its
          length and last entry.
        </li>
        <li>
          A path around the observer is not in the record. The checker cannot see what happened
          there.
        </li>
      </ol>
    </>
  );
}
