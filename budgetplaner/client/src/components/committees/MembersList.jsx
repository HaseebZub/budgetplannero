import { CheckIcon, XIcon, UserIcon, ShieldIcon, UserPlusIcon } from "lucide-react"

const MembersList = ({ members, currentUserId, isAdmin }) => {
  // Sort members: first the current user, then contributors, then non-contributors
  const sortedMembers = [...members].sort((a, b) => {
    // Current user first
    if (a.user._id === currentUserId) return -1;
    if (b.user._id === currentUserId) return 1;

    // Then sort by contribution status
    if (a.hasContributed && !b.hasContributed) return -1;
    if (!a.hasContributed && b.hasContributed) return 1;

    // Then by join date (newest first)
    return new Date(b.joinedAt) - new Date(a.joinedAt);
  });

  // Function to get random pastel color based on name
  const getAvatarColor = (name) => {
    const colors = [
      'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300',
      'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300',
      'bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300',
      'bg-pink-100 text-pink-600 dark:bg-pink-900/40 dark:text-pink-300',
      'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-300',
      'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300',
      'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300',
      'bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300',
    ];

    // Simple hash function to get consistent color for the same name
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  // Format date in a more readable way
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString();
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-100 dark:border-gray-700 h-[500px] flex flex-col">
      <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center">
          <UserIcon size={18} className="text-primary dark:text-primary-light mr-2" />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Committee Members</h3>
        </div>
        <div className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full text-xs font-medium text-gray-600 dark:text-gray-300">
          {members.length} {members.length === 1 ? 'member' : 'members'}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-0">
        {members.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
              <UserPlusIcon size={24} className="text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 mb-2">No members in this committee yet.</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Be the first to join!</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-700">
            {sortedMembers.map((member) => {
              const isCurrentUser = member.user._id === currentUserId;
              const avatarColorClass = getAvatarColor(member.user.name);

              return (
                <li key={member._id} className={`py-4 px-5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-150 ${isCurrentUser ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                  <div className="flex items-center">
                    <div className={`w-10 h-10 rounded-full ${avatarColorClass} flex items-center justify-center mr-3 font-semibold shadow-sm`}>
                      {member.user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center">
                        <p className="font-medium text-gray-800 dark:text-white">
                          {member.user.name}
                        </p>
                        {isCurrentUser && (
                          <span className="ml-2 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                            You
                          </span>
                        )}
                        {isAdmin && (
                          <span className="ml-2 text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full flex items-center">
                            <ShieldIcon size={10} className="mr-1" />
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        Joined {formatDate(member.joinedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    {member.hasContributed ? (
                      <span className="flex items-center bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs px-2.5 py-1 rounded-full">
                        <CheckIcon size={12} className="mr-1" />
                        Contributed
                      </span>
                    ) : (
                      <span className="flex items-center bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs px-2.5 py-1 rounded-full">
                        <XIcon size={12} className="mr-1" />
                        Pending
                      </span>
                    )}

                    {isAdmin && !isCurrentUser && (
                      <button className="ml-3 text-xs text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors duration-150">
                        Remove
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

export default MembersList
