export default function WellProgress({percentage}) {
    return <label className="lessonProgress">
        Exercises on this device
        <progress max="100" value={percentage}/>
        {Math.round(percentage)}%
    </label>
}
