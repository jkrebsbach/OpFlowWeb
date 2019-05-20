/**
 * / Common code for Edit Surgery Surgeon
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'opflow/model/surgery',
    'opflow/model/users',
    'text!opflow/view/partials/team-assignment-modal.html',
    'text!opflow/view/partials/team-assignment-template.html'
],
    function (
        $,
        hbr,
        lodash,
        surgery,
        users,
        teamAssignmentModalTemplate,
        teamAssignmentUserTemplate) {

        var userList = [];
    	var surgeryList = [];
        
        var teamAssignmentModal = hbr.compile(teamAssignmentModalTemplate);
        var assignmentTemplate = hbr.compile(teamAssignmentUserTemplate);

    	/**
       * Initialize the page.
       * @return void
       */
    	var init = function () {

	        var context = {};

	        $('#team-assignment-modal-container').html(teamAssignmentModal(context));


    		// Event handler for Add Procedure Button
            $(document).on('click', '.team-assignment-edit-button', function (e) {
    			showEditTeamAssignmentModal();
    		});

    		$('#team-assignment-modal-container').on('click', '.add-assignment-button', function (e) {
		        addTeamAssignmentRow(null);
    		});

    		$('#team-assignment-modal-container').on('click', '.assignment-remove-button', function (e) {
    			deleteTeamAssignmentRow($(this));
    		});

            $('#team-assignment-modal-container').on('click', '#updateTeam', function (e) {
	            updateTeamAssignments();
	        });

	        $('#team-assignment-modal-container').on('click', '.team-assign-toggle', function (e) {
	            manageTeamAssignmentToggle($(this));
            });

            $('#team-assignment-modal-container').on('change', '.add-team-role', function () {
	            selectTeamUsers($(this));
	        });
    	};

    	// Initialize the page.
    	init();


        var addTeamAssignmentRow = function (user) {

            var userStatus = surgeryList.length == 1 ? 'NewUser' : 'Batch';
            if (user != null) {
                userStatus = 'Assigned';
            }

            var roles = _.union(window.APP_ROLES_NAMES, window.SUPPORT_ROLES_NAMES);
            var context = {
                Roles: roles,
                Users: _.filter(userList, { 'RoleID': roles[0].RoleID }),
                User: user,
                UserStatus: userStatus
            };
            $('#assignmentTable tbody').append(assignmentTemplate(context));
        };

        /**
        * Displays the Add procedure modal
        */
        var showEditTeamAssignmentModal = function () {
            // remove any added from previous modal interaction
            $('.team-assignment-user').remove();

            if (surgeryList.length == 1) {
                surgery.getUsers(surgeryList[0], function(surgeryUsers) {
                    $.each(surgeryUsers, function(i, surgeryUser) {
                        addTeamAssignmentRow(surgeryUser);
                    });
                });
            } else {
                // default page setup
                addTeamAssignmentRow(null);
            }

            $('#team-assignment-modal').modal('show');
        };
		
    	/**
         * Remove procedure from surgery
         */
        var deleteTeamAssignmentRow = function (button) {
            var assignmentRow = button.closest('tr');

            assignmentRow.remove();
        };

        var selectTeamUsers = function (teamRole) {
            var roleId = teamRole.val();
            var userRow = teamRole.closest('tr.team-assignment-user');

            var roleUsers = _.filter(userList, { 'RoleID': parseInt(roleId) });

            var userSelect = userRow.find('.add-team-user');
            userSelect.empty();
            $.each(roleUsers, function (i, roleUser) {
                userSelect.append('<option value=' + roleUser.UserID + '>' + roleUser.LastName + ', ' + roleUser.FirstName + '</option>');
            });
        };

        /**
         * Either add or remove user - cannot do both or neither
         */
        var manageTeamAssignmentToggle = function (toggleButton) {
            var assignmentRow = toggleButton.closest('tr');

            var toggleState = toggleButton.data('state');
            var assignUser = true;
            if (toggleState == 'assign') {
                assignUser = toggleButton.is(':checked');
            } else {
                assignUser = !toggleButton.is(':checked');
            }

            var assignButton = assignmentRow.find('.team-assign-toggle[data-state="assign"]');
            var removeButton = assignmentRow.find('.team-assign-toggle[data-state="remove"]');

            assignButton.prop('checked', assignUser);
            removeButton.prop('checked', !assignUser);
        };

        /**
         * Update room / start time properties for a surgery
         */
        var updateTeamAssignments = function () {
            var assignments = $('.team-assignment-user');

            var edits = new Array();
            $.each(assignments, function (i, assignmentRow) {
                var assignment = $(assignmentRow);
                var userId = parseInt(assignment.find('.add-team-user').val());
                var assign = assignment.find('.team-assign-toggle[data-state="assign"]').is(':checked');
                var remove = assignment.find('.team-assign-toggle[data-state="remove"]').is(':checked');

                var match = _.find(edits, { UserID: userId });
                if (match != null) {
                    alert('User: ' + assignment.find('.add-team-user :selected').text() + ' selected more than once.');
                    edits = null;
                    return false;
                }

                if (assign) {
                    edits.push({
                        UserID: userId,
                        Assign: true
                    });
                }
                if (remove) {
                    edits.push({
                        UserID: userId,
                        Assign: false
                    });
                }
                return true;
            });

            if (edits == null || edits.length === 0)
                return;

            surgery.updateTeamAssignments(surgeryList, edits, function (data) {
                window.location.reload();
            });
        };

        return {
            loadUsers: function(usersParam) {
                userList = usersParam;
            },
            
		    loadSurgeries: function (surgeriesParam) {
                surgeryList = surgeriesParam;

		        showEditTeamAssignmentModal();
		    },
            
		    loadSurgery: function (surgeryId) {
                surgeryList = [surgeryId];

                users.searchUsers(null, null, function(data) {
                    userList = data;
                });
		    }
    	};
    });
