const VoterLayout = ({ children }) => {
    return (
        <div className="min-h-screen bg-zinc-950 flex flex-col md:flex-row">
            {/* Main Content Area */}
            <main className="flex-1 min-h-screen overflow-x-hidden relative">
                {/* Background Decoration */}
                <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[120px] rounded-full -z-10 pointer-events-none"></div>
                <div className="fixed bottom-0 left-[20%] w-[400px] h-[400px] bg-indigo-600/5 blur-[100px] rounded-full -z-10 pointer-events-none"></div>

                <div className="max-w-5xl mx-auto md:p-12 p-6 min-h-screen">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default VoterLayout;
