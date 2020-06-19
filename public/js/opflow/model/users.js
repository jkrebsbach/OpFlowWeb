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
        createUser: function (fname, lname, initials, title, email, phone, roleId, specialtyId, password, successCallback, errorCallback) {
            opflowXhr.withErrorHandler(
                'post',
                '/api/user',
                {
                    RoleID: roleId,
                    SpecialtyID: specialtyId,
                    Initials: initials,
                    FirstName: fname,
                    LastName: lname,
                    Email: email,
                    Title: title,
                    CellPhone: phone,
                    Password: password
                },
                successCallback,
                errorCallback
            );
        },

        /**
         * Passes a list of bundles belonging to the specified specialtyId to the success callback.
         * @param nameSearchText - optional - filter with portion of username string
         * @param roleId - optional - filter by user Role ID
         * @param successCallback - returns list of user filtered by any search criteria
         */
        updateUser: function (userId, fname, lname, initials, title, email, phone, roleId, specialtyId, successCallback) {
            opflowXhr.put(
                '/api/user?' + $.param(
                    {
                        userId: userId
                    }
                ),
                {
                    RoleID: roleId,
                    SpecialtyID: specialtyId,
                    Initials: initials,
                    FirstName: fname,
                    LastName: lname,
                    Email: email,
                    Title: title,
                    CellPhone: phone
                },
                successCallback
            );
        },

        /**
         * Resets password of user based on userID
         * @param userId - required - ID of user
         * @param NewPassword - required - new password
         * @param ConfirmPassword - required - confirmation of new password
         * @param successCallback - refreshes the search
         */
        resetPassword: function (userId, NewPassword, ConfirmPassword, successCallback) {
            opflowXhr.post(
                '/api/user/ResetPassword?' + $.param(
                    {
                        userId: userId
                    }
                ),
                {
                    NewPassword: NewPassword,
                    ConfirmPassword: ConfirmPassword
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
                    specialtyId: specialtyId
                },
                successCallback
            );
        },

        locationAssignment: function (userId, successCallback) {
            opflowXhr.get(
                '/api/user/locationAssignment',
                {
                    UserID: userId
                },
                successCallback
            );
        },

        updateLocationAssignment: function (userId, locationId, successCallback) {
            opflowXhr.post(
                '/api/user/locationAssignment',
                {
                    UserID: userId,
                    LocationID: locationId
                },
                successCallback
            );
        },

        /**
         * Deletes a User
         * @param id - optional - filter with portion of username string
         */
        deleteUser: function (id, successCallback) {
            opflowXhr.delete(
                '/api/user?' + $.param(
                    {
                        userId: userId
                    }),
                {},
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