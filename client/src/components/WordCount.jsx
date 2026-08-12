const WordCount = ({ words }) => {
    return (
        <div className="wordCount">
            Words : {words.length > 0 && (
                <span>{words.length}</span>
            )}
        </div>
    )
}


export default WordCount