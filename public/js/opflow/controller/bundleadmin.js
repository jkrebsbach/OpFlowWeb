/**
 * /bundleadmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/specialty',
    'opflow/model/procedures', 
    'opflow/model/bundles', 
    'text!opflow/view/bundleadmin/app-content-header.html',
    'text!opflow/view/bundleadmin/list.html'],
    function ($, hbr, moment, lodash, datepicker, select2, specialty, procedures, bundle, template, listTemplate) {

        var specialties = null;
        var bundleList = null;
        var procedureList = null;

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            // Admin users only
            if (OpFlow.AuthorizedUser.RoleType != 'Admin') {
                window.location = '/Home.html';
            }

            $("#content-app-heading").on("click", '#searchButton', function () {
                searchBundles();
            });

            $("#content-app-heading").on("click", '#clearButton', function () {
                $("#specialty").val(null);
            });

            $('.action-buttons-table').on("click", '#new-bundle-button', function () {
                showNewBundleModal();
            });

            $('#add-bundle-modal').on("click", '#save-bundle-button', function () {
                saveNewBundle();
            });

            $('#add-bundle-modal').on("click", '.procedure-remove-sign', function () {
                removeBundleProcedure($(this));
            });

            $('#add-bundle-modal').on("change", '.item-edit-specialty', function () {
                updateProcedureDropdowns($(this));
            });

            $('#search-list-target').on("click", '.delete-item-button', deleteBundle);

            // Event handler to edit bundles
            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));

            //Get list of groups
            specialty.get(
                function (data) {
                    specialties = data;
                    populateSpecialtyDropdown();
                }
            );

            procedures.find(
                function (data) {
                    procedureList = data;

                    $.each(data, function () {
                        var html = '<option value="' + this.ProcedureID + '">' + this.CPTCode + ' - ' + this.ProcedureDescription + '</option>';
                        $('.procedure-id').append(html);
                    });
                }
            );

            // Event handler for Add Procedure button
            $('#add-procedure-btn').on('click', function (e) {
                e.preventDefault();

                addProcedureBundle({ ProcedureID: null });
            });
        }

        var refreshPage = function() {
            var $specialtySelects = $('.specialty-select');

            $.each($specialtySelects, function (i, specialtySelects) {
                var originalValue = $(specialtySelects).data('original-value');
                if (originalValue != null && originalValue != '') {
                    $(specialtySelects).val(originalValue);
                }
            });
        };

        var populateSpecialtyDropdown = function () {
            var $specialtySelects = $('.specialty-select');

            $specialtySelects.empty();
            $specialtySelects.append("<option value=''></option>");
            $.each(specialties, function (i, specialty) {
                $specialtySelects.append($('<option>',
                    {
                        value: specialty.SpecialtyID,
                        text: specialty.SpecialtyDescription
                    }));
            });

            refreshPage();
        };

        /**
         * Allow administrators to edit a bundle.
         * @param e
         */
        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var bundleId = $readRow.data('item-id');

            var bundle = _.find(bundleList, { BundleID: bundleId });
            loadEditBundle(bundle);
        };

        var deleteBundle = function(e) {
            e.preventDefault();
            var deleteButton = $(this);
            var confirmDelete = confirm('Delete this bundle?');

            if (!confirmDelete)
                return;

            var bundleId = deleteButton.data('bundle-id');

            bundle.delete(bundleId,
                function() {
                    searchBundles();
                });

        };

        var searchBundles = function () { // List all defined bundles
            var specialtyId = $('#specialty').val();

            bundle.findBySpecialtyId(specialtyId,
                function (data) {
                    bundleList = data;
                    var context = {
                        Bundles: data,
                        Specialties: specialties
                    };
                    var compiledListTemplate = hbr.compile(listTemplate);

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(context));

                    refreshPage();
                }
            );
        };

        var showNewBundleModal = function () {
            loadEditBundle(null);
        };

        var bundleId;
        var loadEditBundle = function (bundle) {
            bundleId = (bundle == null ? null : bundle.BundleID);
            $('#new-bundle-description').val(bundle == null ? '' : bundle.BundleDescription);
            $('.item-edit-specialty').val(bundle == null ? '' : bundle.SpecialtyID);

            $('#add-bundle-modal').modal('show');

            $('#save-bundle-button').html(bundle == null ? 'Create' : 'Update');

            var bundleProcedures = new Array();
            if (bundle == null) {
                bundleProcedures.push({ ProcedureID: null });
            } else {
                bundleProcedures = bundle.Procedures;
            }

            $('#bundle-procedure-list').empty();
            $.each(bundleProcedures, function(index, procedure) {
                addProcedureBundle(procedure);
            });
        };

        var updateProcedureDropdowns = function () {
            var specialtyId = $('.item-edit-specialty').val();
            var procedures = $('.procedure-id');
            procedures.empty();

            $.each(procedureList, function () {
                if (this.SpecialtyID == specialtyId) {
                    html = '<option value="' + this.ProcedureID + '">' + this.CPTCode + ' - ' + this.ProcedureDescription + '</option>';
                    procedures.append(html);
                }
            });
        };

        var addProcedureBundle = function(procedure) {
            var html = '<tr><td><select class="procedure-id select2"></select></td>' +
                '<td class="procedure-remove-sign remove-sign" ><em class="icon-close"></em></td></tr>';
            var procedureRow = $($.parseHTML(html));

            var specialtyId = $('.item-edit-specialty').val();

            $.each(procedureList, function () {
                if (this.SpecialtyID == specialtyId) {
                    html = '<option value="' + this.ProcedureID + '">' + this.CPTCode + ' - ' + this.ProcedureDescription + '</option>';
                    procedureRow.find('.procedure-id').append(html);
                }
            });

            procedureRow.find('.procedure-id').val(procedure.ProcedureID);
            $('#bundle-procedure-list').append(procedureRow);

            $('.select2').select2({ width: '450px' });
        };

        var saveNewBundle = function () {
            var bundleDescription = $('#new-bundle-description').val();
            var specialtyId = $('.item-edit-specialty').val();

            var procedures = new Array();
            $.each($('#bundle-procedure-list tr'), function (i, row) {
                procedures.push($(row).find('.procedure-id').val());
            });

            var bundleObject = {
                BundleDescription: bundleDescription,
                SpecialtyID: specialtyId,
                Procedures: procedures
            };

            $('#add-bundle-modal').modal('hide');

            if (bundleId == null) {
                bundle.create(bundleObject, function(data) {
                    // refresh bundle table as appropriate
                    searchBundles();
                });
            } else {
                bundle.save(bundleId, bundleObject, function (data) {
                    // refresh bundle table as appropriate
                    searchBundles();
                });
            }
        }

        var removeBundleProcedure = function(button) {
            button.closest('tr').remove();
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });