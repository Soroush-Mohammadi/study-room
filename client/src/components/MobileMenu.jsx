const MobileMenu = ({ toggleWordList, toggleWordListMenu, children, words }) => {

    const handleToggle = () => {
        toggleWordList(true)
    }
    return (
        <div className="mobile_menu">
            {words.length > 0 && (
                <div>
                    {children}
                </div>
            )}
            <img
                src="./assets/wordlist-icon.png"
                alt=""
                onClick={handleToggle}
            />
        </div>
    )
}

export default MobileMenu