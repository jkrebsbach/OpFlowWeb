define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function user() {
        return {
            UserID: null,
            UserName: null
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Bundle object.
         * @return Card
         */
        new: function () {
            return user();
        },

        /**
         * Passes a list of bundles belonging to the specified specialtyId to the success callback.
         * @param nameSearchText - optional - filter with portion of username string
         * @param roleId - optional - filter by user Role ID
         * @param successCallback - returns list of user filtered by any search criteria
         */
        searchUsers: function (nameSearchText, roleId, successCallback) {
            opflowXhr.get(
                '/api/user/searchUsers',
                {
                    nameSearchText: nameSearchText,
                    roleId: roleId
                },
                successCallback
            );
        },

        /**
         * Passes a list of bundles belonging to the specified specialtyId to the success callback.
         * @param nameSearchText - optional - filter with portion of username string
         * @param roleId - optional - filter by user Role ID
         * @param successCallback - returns list of user filtered by any search criteria
         */
        searchUsersByOption: function (nameSearchText, roleId, specialtyId, successCallback) {
            opflowXhr.get(
                '/api/user/searchUsers',
                {
                    nameSearchText: nameSearchText,
                    roleId: roleId,
                    specialtyId
                },
                successCallback
            );
        },

        /**
         * Passes a list of bundles belonging to the specified specialtyId to the success callback.
         * @param nameSearchText - optional - filter with portion of username string
         * @param roleId - optional - filter by user Role ID
         * @param successCallback - returns list of user filtered by any search criteria
         */
        authorizedUser: function (currentUser, successCallback) {
            opflowXhr.get(
                '/api/user/authorizedUser',
                {
                    currentUser:currentUser
                },
                successCallback
            );
        }
    };
});