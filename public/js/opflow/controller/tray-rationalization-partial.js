/**
 * / Common logic for tray rationalization
 */
define([
        'jquery',
        'handlebars',
        'moment',
        'opflow/model/tray-rationalization',
    'opflow/model/item',
    'text!opflow/view/tray-rationalization/analytics-modal-template.html',
        'text!opflow/view/tray-rationalization/tray-custom-instrument.html', 
        'text!opflow/view/tray-rationalization/manage-proposal-template.html',
    'text!opflow/view/tray-rationalization/manage-proposal-items.html',
    'text!opflow/view/tray-rationalization/tray-audit-case-list.html'
    ],
    function ($, hbr, moment, trayRationalization, item,
        analyticsModalTemplate, customInstrumentTemplate,
        manageProposalTemplate, manageProposalItems, auditCaseListTemplate) {
        
        var compiledCustomInstrumentTemplate = hbr.compile(customInstrumentTemplate);
        var compiledManageProposal = hbr.compile(manageProposalTemplate);
        var compiledManageProposalItems = hbr.compile(manageProposalItems);
        var compiledAuditCaseList = hbr.compile(auditCaseListTemplate);
        var compiledAnalyticsModalTemplate = hbr.compile(analyticsModalTemplate);

        var _specialties = null;
        var _trays = null;
        var _surgeons = null;
        var _questions = null;
        
        var _proposedTrayId = null;
        var _refreshPage = null;

        var _initialized = false;

        var init = function (specialties, trays, surgeons, questions, refreshPage) {
            if (_initialized) // prevent firing twice
                return;

            _specialties = specialties;
            _trays = trays;
            _surgeons = surgeons;
            _questions = questions;
            
            _refreshPage = refreshPage;

            var data = {
                Specialties: specialties,
                Trays: trays
            };
            $('#analytics-modal').html(compiledAnalyticsModalTemplate(data)).find('.select2').select2({ width: '400px' });

            $('#approval').on('click', '.summary-download-btn', downloadSummary);
            $('#approval').on('click', '.analytic-download-btn', showDownloadAnalytics);
            $('#approval').on('click', '.approval-upload-btn', uploadApproval);
            $('#approval').on('click', '.approval-download-btn', downloadApproval);
            $('#analytics-modal').on('click', '.download-analytics-btn', downloadAnalytics);

            $('#configure-tray-modal').on('click', '.config-all-item-chk', toggleItemCheckAll);
            $('#configure-tray-modal').on('click', '.filter-instrument-btn', loadConfigurationItems);
            $('#configure-tray-modal').on('click', '.add-tray-btn', addProposedTrayInstruments);

            $('#tray-audit-modal').on('click', '.config-all-item-chk', toggleCaseCheckAll);
            $('#tray-audit-modal').on('click', '.audit-case-search-btn', searchAuditCase);
            $('#tray-audit-modal').on('click', '.add-selected-cases-btn', addAuditCases);
            $('#tray-audit-modal').on('change', '.audit-case-surgeon', auditSurgeonChanged);

            $('#custom-instrument-modal').on('click', '.custom-instrument-btn', addCustomInstrument);
            $('.content-wrapper').on('click', '.tray-audit-process-btn', showAuditProcess);

            // Event handler for Tray photo import submit button
            $('#file-upload-form').submit(function (e) {
                e.preventDefault();

                var target = $(this).data('type-id');
                uploadApprovalExecute(target);
            });

            // Event handler for Implementation attachment upload button
            $('#implementation-upload-form').submit(function (e) {
                e.preventDefault();

                var type = $(this).data('type');
                var target = $(this).data('target');
                uploadImplementationExecute(type, target);
            });

            _initialized = true;
        };

        var showConfigureModal = function(proposedTrayId, trayName) {
            _proposedTrayId = proposedTrayId;

            var $modal = $('#configure-tray-modal');
            $modal.modal('show');
            
            var context = {
                TrayProposalID: _proposedTrayId,
                TrayName: trayName,
                Specialties: _specialties,
                Trays: _trays,
                Surgeons: _surgeons,
                Questions: _questions,
                Vendor: OpFlow.AuthorizedUser.IsVendorRep
            };

            $('.proposal-detail').html('');

            var $proposalDetail = $('.proposal-header');
            $proposalDetail.html(compiledManageProposal(context));
            
            $proposalDetail.data('proposed-tray-id', _proposedTrayId);
            
            $proposalDetail.find('.config-specialty').select2({ width: '400px' })
                .on('change', specialtyChanged);
            $proposalDetail.find('.config-tray').select2({ width: '400px' })
                .on('change', loadConfigurationItems);
            $proposalDetail.find('.config-surgeon').select2({ width: '400px' })
                .on('change', surgeonChanged);
            $proposalDetail.find('.config-card').select2({ width: '400px' })
                .on('change', loadConfigurationItems);
        };

        var specialtyChanged = function(e) {
            var selectedSpecialties = $(e.target).val();

            var $surgeonSelect = $('#tray-configuration-header .config-surgeon');
            $surgeonSelect.empty();

            $.each(_surgeons, function() {
                var specialtyId = (this.SpecialtyID == null ? null : this.SpecialtyID.toString());

                if (selectedSpecialties == null ||
                    _.indexOf(selectedSpecialties, specialtyId) > -1) {

                    $surgeonSelect.append($('<option></option')
                        .attr('value', this.UserID)
                        .text(this.LastName + ', ' + this.FirstName));
                }
            });

            loadConfigurationItems();
        };

        var toggleCaseCheckAll = function () {
            var checkAll = $(this).is(':checked');
            $('#tray-audit-modal').find('.select-case-chk').prop("checked", checkAll);
        };

        var searchAuditCase = function () {
            var trayProposalId = $('.configure-tray-select').val();

            var surgeonUserId = $('.audit-case-surgeon').val();
            var specialtyId = $('.audit-case-specialty').val();
            var trayId = $('.audit-case-tray').val();
            var cardId = $('.audit-case-card').val();
            var priority = $('.audit-case-priority').val();
            var roomGroupId = $('.audit-case-room-group').val();
            var beginDate = $('.audit-case-begin-date').val();
            var endDate = $('.audit-case-end-date').val();
            var target = $(this).data('target');

            $('#tray-audit-search-pnl').html('Searching...');

            trayRationalization.searchCases(trayProposalId,
                surgeonUserId,
                specialtyId,
                trayId,
                cardId,
                priority,
                roomGroupId,
                beginDate,
                endDate,
                target,
                function (data) {
                    $('#tray-audit-search-pnl').html(compiledAuditCaseList(data));
                });
        };

        var addAuditCases = function () {
            var surgeries = new Array();
            var target = $(this).data('target');
            var proposedTrayId = $(this).data('tray');

            $.each($('#tray-audit-search-pnl input.select-case-chk'), function (idx, row) {
                var checked = $(this).is(':checked');
                if (checked) {
                    surgeries.push($(this).data('surgery-id'));
                }
            });

            if (surgeries.length == 0) {
                alert('No cases selected');
                return;
            }

            $('#tray-audit-modal').modal('hide');
            $('#tray-audit-search-pnl').html('');


            trayRationalization.addCaseAudit(proposedTrayId, surgeries, target, function (data) {
                _refreshPage(proposedTrayId);
            });
        };

        var auditSurgeonChanged = function (e) {
            var surgeonId = $(e.target).val();

            var $cardSelect = $('#tray-audit-modal .audit-case-card');
            $cardSelect.empty();

            if (surgeonId == '') {
                $cardSelect.append('<option value="">Select surgeon</option>');
            } else {
                $cardSelect.append('<option value=""></option>');
                trayRationalization.surgeonCards([surgeonId], function (cards) {
                    $.each(cards, function () {
                        $cardSelect.append($('<option></option')
                            .attr('value', this.CardID)
                            .text(this.OwnerLastName + ' - ' + this.CardDescription));
                    });
                });
            }
        };

        var toggleItemCheckAll = function () {
            var checkAll = $(this).is(':checked');
            $('#configure-tray-modal').find('.config-item-chk').prop("checked", checkAll);
        }

        var loadConfigurationItems = function() {
            var $header = $('#configure-tray-modal');

            var questions = new Array();
            var selectedSpecialties = $header.find('.config-specialty').val();
            var selectedTrays = $header.find('.config-tray').val();
            var surgeons = $header.find('.config-surgeon').val();
            var selectedCards = $header.find('.config-card').val();
            var cptCode = $header.find('.config-cpt').val();
            $.each($header.find('.config-question'), function(idx, question) {
                var $question = $(question);
                var answer = $question.val();
                if (answer != '') {
                    questions.push({
                        QuestionID: $question.data('question'),
                        Answer: $question.val()
                    });
                }
            });

            if (selectedSpecialties == null && selectedTrays == null && surgeons == null && selectedCards == null && cptCode == '' && questions.length == 0) {
                $('#configure-tray-modal .proposal-detail').html('No filter provided');
                return;
            }

            $('#configure-tray-modal .proposal-detail').html('Loading...');

            trayRationalization.trayRationalizationConfig(_proposedTrayId, selectedSpecialties, selectedTrays, surgeons, selectedCards, cptCode, questions, function(data) {
                $('#configure-tray-modal .proposal-detail').html(compiledManageProposalItems(data));
            });
        };
        var showAuditProcess = function (e) {
            $('#audit-protocol-modal').modal('show');
        };

        var surgeonChanged = function(e) {
            var surgeons = $(e.target).val();
            
            var $cardSelect = $('#configure-tray-modal .config-card');
            $cardSelect.empty();

            loadConfigurationItems();

            if (surgeons == null) {
                $cardSelect.append('<option value="">Select surgeon</option>');
            } else {
                trayRationalization.surgeonCards(surgeons, function(cards) {
                    $.each(cards, function() {
                        $cardSelect.append($('<option></option')
                            .attr('value', this.CardID)
                            .text(this.OwnerLastName + ' - ' + this.CardDescription));
                    }); 
                });
            }
        };

        var addProposedTrayInstruments = function(e) {
            var instruments = getConfigInstruments();

            if (instruments.length == 0) {
                alert('No instruments selected for tray');
                return;
            }

            var trayName = $('.new-tray-name').val();
            var specialtyId = $('.new-tray-specialty').val();
            var proposedTrayId = $('.proposal-header').data('proposed-tray-id');
            var customized = $('#new-tray-customized').is(':checked');

            if (proposedTrayId == null) {
                if (trayName == '') {
                    alert('No name for new tray');
                    return;
                }
                if (specialtyId == '') {
                    alert('No specialty for new tray');
                    return;
                }
            }

            trayRationalization.addProposedTrayItems(proposedTrayId, trayName, specialtyId, customized, instruments, function(proposedTrayId) {
                $('#configure-tray-modal').modal('hide');
                _refreshPage(proposedTrayId);
            });
        };
        var addCustomInstrument = function () {
            var instrumentId = $('#custom-instrument-select').val();
            var quantity = $('#custom-instrument-quantity').val();

            if (quantity == 0) {
                alert('Provide quantity of instruments');
                return;
            }

            var instruments = [
                {
                    InstrumentID: instrumentId,
                    Quantity: quantity
                }
            ];

            trayRationalization.addProposedTrayItems(_proposedTrayId, null, null, null, instruments, function(proposedTrayId) {
                $('#custom-instrument-modal').modal('hide');
                _refreshPage(proposedTrayId);
            });
        };
        var getConfigInstruments = function() {
            var instruments = new Array();
            $.each($('#configure-tray-modal .config-row'),
                function() {
                    var $row = $(this);
                    var $checkbox = $row.find('.config-item-chk');
                    if ($checkbox.prop('checked')) {
                        instruments.push({
                            InstrumentID: $row.data('instrument-id'),
                            TrayItemID: $row.data('tray-item-id'),
                            Quantity: $row.data('quantity')
                        });
                    }
                });

            return instruments;
        };

        var downloadSummary = function () {
            var trayProposalId = $('.configure-tray-select').val();
            $('#please-wait-modal').modal('show');

            trayRationalization.getTraySummary(trayProposalId, function (data) {
                $('#please-wait-modal').modal('hide');

                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = proposedName + ' Tray Summary.pdf';
                var contentType = 'data: application/pdf';
                download(data, filename, contentType);
            });
        };

        var downloadApproval = function (e) {
            e.preventDefault();
            var trayProposalId = $('.configure-tray-select').val();
            var typeId = $(this).data('type-id');
            var filename = $(this).data('file');

            trayRationalization.getTrayApproval(trayProposalId, typeId, function (data) {
                var contentType = 'data: application/octet-stream';
                download(data, filename, contentType);
            });
        };

        var showDownloadAnalytics = function () {
            $('#analytics-modal').modal('show');
        };

        var downloadAnalytics = function () {
            var trayProposalId = $('.configure-tray-select').val();
            $('#analytics-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            var specialtyId = $('#analytic-specialty').val();
            var trayId = $('#analytic-tray').val();

            trayRationalization.getTraySummaryAnalytics(trayProposalId, specialtyId, trayId, function (data) {
                $('#please-wait-modal').modal('hide');

                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = proposedName + ' Tray Summary.pdf';
                var contentType = 'data: application/pdf';
                download(data, filename, contentType);
            });
        };

        var uploadApproval = function () {
            $('#upload-approval-modal').modal('show');
            var typeId = $(this).data('type-id');

            $('#file-upload-form').data('type-id', typeId);
        };

        var uploadApprovalExecute = function (typeId) {
            var fileSource = $('#import-file-source')[0];

            if (fileSource.files.length == 0) {
                alert('Please select a file to import');
                return;
            }

            var trayProposalId = $('.configure-tray-select').val();
            var file = fileSource.files[0];

            var formData = new FormData();
            formData.append('filename', file, file.name);

            $('#upload-approval-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            trayRationalization.putApproval(trayProposalId,
                typeId,
                formData,
                function (data) {
                    $('#please-wait-modal').modal('hide');
                    $('#import-file-source').val('');
                    refreshPage(trayProposalId);
                });
        };
        var uploadImplementationExecute = function (type, target) {
            var fileSource = $('#implementation-file-source')[0];

            if (fileSource.files.length == 0) {
                alert('Please select a file to import');
                return;
            }

            var file = fileSource.files[0];

            var formData = new FormData();
            formData.append('filename', file, file.name);

            $('#implementation-upload-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            if (type == 'I') {
                trayRationalization.putImplementation(target,
                    formData,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var context = { Implementation: data };
                        $('#implementation-process').html(compiledImplementationGrid(context));

                        $('a[href="#imp-0"]').tab('show');
                    });
            } else {
                trayRationalization.putOrgChart(type,
                    target,
                    formData,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var context = { Proposals: data };
                        $('#implementation-org').html(compiledImplementationOrganization(context));

                        loadOrgPhotos();
                    });
            }
        };

        // Public API
        return {
            init: init,

            manageProposals: function () {
                var proposedTrayId = $(this).data('tray-id');
                var trayName = $(this).data('name');
                showConfigureModal(proposedTrayId, trayName);
            },

            customInstrument: function () {
                _proposedTrayId = $(this).data('tray-id');
                $('#custom-instrument-modal').modal('show');
                var body = $('#custom-instrument-modal .modal-body');
                body.html('Loading...');

                item.getInstruments(function(data) {
                    body.html(compiledCustomInstrumentTemplate(data));
                    body.find('.select2').select2({ width: '400px' });
                });
            },

            showSearchAuditCase: function () {
                $('#tray-audit-modal').find('.modal-title').text('Add Case for Audit');

                var proposedTrayId = $('.configure-tray-select').val();

                $('.audit-case-search-btn').data('target', 'A');
                $('.add-selected-cases-btn').data('target', 'A');
                $('.add-selected-cases-btn').data('tray', proposedTrayId);
                $('#tray-audit-modal').modal('show');
            },

            showSearchCountCase: function () {
                $('#tray-audit-modal').find('.modal-title').text('Add Case for Counting');

                var proposedTrayId = $('.configure-tray-select').val();

                $('.audit-case-search-btn').data('target', 'C');
                $('.add-selected-cases-btn').data('target', 'C');
                $('.add-selected-cases-btn').data('tray', proposedTrayId);
                $('#tray-audit-modal').modal('show');
            },
            
            createProposal: function() {
                showConfigureModal(null);
            },

            deleteProposedTrayInstrument: function(e) {
                e.preventDefault();

                var trayProposalId = $(this).data('tray-id');
                var instrumentId = $(this).data('instrument-id');
                var proceed = confirm('Delete this instrument from proposed tray?');

                if (!proceed) {
                    return;
                }

                trayRationalization.deleteProposedTrayItem(trayProposalId, instrumentId, function(data) {
                    _refreshPage(trayProposalId);
                });
            },

            addComparableInstrument: function (e) {
                e.preventDefault();

                var trayId = $(this).data('tray-id');
                var instrumentId = $(this).data('instrument-id');

                $('.comparable-instrument-btn').data('tray-id', trayId);
                $('.comparable-instrument-btn').data('instrument-id', instrumentId);

                $('#comparable-instrument-modal').modal('show');
            }
        };
    });